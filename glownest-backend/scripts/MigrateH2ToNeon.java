import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * One-off copy of the Glownest H2 file database into the Neon PostgreSQL database.
 *
 * Rows are copied in dependency order (users -> salons -> salon_services -> bookings),
 * keeping the original primary keys so foreign keys stay valid. Identity sequences are
 * advanced past the imported ids afterwards. Re-running is safe: rows whose id (or,
 * for users, email) already exist in Neon are left alone.
 *
 * Run through scripts/migrate-h2-to-neon.sh, which supplies the drivers and credentials.
 * Supported arguments: --dry-run (do everything, then roll back).
 */
public class MigrateH2ToNeon {

    private static boolean dryRun;
    private static final Map<String, int[]> STATS = new LinkedHashMap<>();

    public static void main(String[] args) throws Exception {
        dryRun = Arrays.asList(args).contains("--dry-run");

        String srcUrl = env("H2_URL", "jdbc:h2:file:./data/glownest");
        String srcUser = env("H2_USERNAME", "SA");
        String srcPass = env("H2_PASSWORD", "");
        String dstUrl = require("DB_URL");
        String dstUser = require("DB_USERNAME");
        String dstPass = require("DB_PASSWORD");

        System.out.println("H2 source   : " + srcUrl);
        System.out.println("Neon target : " + dstUrl.replaceAll("(password=)[^&]*", "$1***"));
        System.out.println("Mode        : " + (dryRun ? "DRY RUN - nothing will be committed" : "IMPORT"));
        System.out.println();

        try (Connection src = DriverManager.getConnection(srcUrl, srcUser, srcPass);
             Connection dst = DriverManager.getConnection(dstUrl, dstUser, dstPass)) {

            dst.setAutoCommit(false);
            try {
                Map<Long, Long> users = copyUsers(src, dst);
                Map<Long, Long> salons = copySalons(src, dst, users);
                Map<Long, Long> services = copyServices(src, dst, salons);
                copyBookings(src, dst, users, salons, services);
                resetSequences(dst);

                if (dryRun) {
                    dst.rollback();
                } else {
                    dst.commit();
                }

                printSummary(dst);
            } catch (Exception e) {
                dst.rollback();
                throw e;
            }
        }
    }

    // ---------------------------------------------------------------- tables

    private static Map<Long, Long> copyUsers(Connection src, Connection dst) throws SQLException {
        String select = "SELECT id, full_name, email, password, role, created_at FROM users ORDER BY id";
        Map<Long, Long> ids = new HashMap<>();
        int read = 0, inserted = 0, present = 0, unresolved = 0;

        try (Statement st = src.createStatement(); ResultSet rs = st.executeQuery(select)) {
            while (rs.next()) {
                read++;
                long oldId = rs.getLong("id");
                String email = rs.getString("email");

                Long existing = findId(dst, "SELECT id FROM users WHERE email = ?", email);
                if (existing != null) {
                    ids.put(oldId, existing);
                    present++;
                    continue;
                }

                if (!dryRun) {
                    try (PreparedStatement ps = dst.prepareStatement(
                            "INSERT INTO users (id, full_name, email, password, role, created_at) " +
                            "OVERRIDING SYSTEM VALUE VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")) {
                        ps.setLong(1, oldId);
                        ps.setString(2, rs.getString("full_name"));
                        ps.setString(3, email);
                        ps.setString(4, rs.getString("password"));
                        ps.setString(5, rs.getString("role"));
                        ps.setObject(6, timestamp(rs, "created_at"));

                        if (ps.executeUpdate() == 0) {
                            Long byEmail = findId(dst, "SELECT id FROM users WHERE email = ?", email);
                            if (byEmail == null) {
                                throw new SQLException("User id " + oldId + " (" + email
                                        + ") collides with a different row in Neon");
                            }
                            ids.put(oldId, byEmail);
                            present++;
                            continue;
                        }
                    }
                }
                ids.put(oldId, oldId);
                inserted++;
            }
        }

        STATS.put("users", new int[]{read, inserted, present, unresolved});
        return ids;
    }

    private static Map<Long, Long> copySalons(Connection src, Connection dst, Map<Long, Long> users)
            throws SQLException {
        String select = "SELECT id, name, description, address, city, phone, category, opening_time, " +
                "closing_time, active, vendor_id, created_at, image_url FROM salons ORDER BY id";
        Map<Long, Long> ids = new HashMap<>();
        int read = 0, inserted = 0, present = 0, unresolved = 0;

        try (Statement st = src.createStatement(); ResultSet rs = st.executeQuery(select)) {
            while (rs.next()) {
                read++;
                long oldId = rs.getLong("id");
                Long vendorId = users.get(rs.getLong("vendor_id"));
                if (vendorId == null) {
                    System.out.println("  ! salon " + oldId + " skipped: vendor " + rs.getLong("vendor_id") + " not imported");
                    unresolved++;
                    continue;
                }

                Long existing = findId(dst, "SELECT id FROM salons WHERE vendor_id = ?", vendorId);
                if (existing != null) {
                    ids.put(oldId, existing);
                    present++;
                    continue;
                }

                if (!dryRun) {
                    try (PreparedStatement ps = dst.prepareStatement(
                            "INSERT INTO salons (id, name, description, address, city, phone, category, " +
                            "opening_time, closing_time, active, vendor_id, created_at, image_url) " +
                            "OVERRIDING SYSTEM VALUE VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
                            "ON CONFLICT DO NOTHING")) {
                        ps.setLong(1, oldId);
                        ps.setString(2, rs.getString("name"));
                        ps.setString(3, rs.getString("description"));
                        ps.setString(4, rs.getString("address"));
                        ps.setString(5, rs.getString("city"));
                        ps.setString(6, rs.getString("phone"));
                        ps.setString(7, rs.getString("category"));
                        ps.setObject(8, time(rs, "opening_time"));
                        ps.setObject(9, time(rs, "closing_time"));
                        ps.setBoolean(10, rs.getBoolean("active"));
                        ps.setLong(11, vendorId);
                        ps.setObject(12, timestamp(rs, "created_at"));
                        ps.setString(13, rs.getString("image_url"));

                        if (ps.executeUpdate() == 0) {
                            Long byVendor = findId(dst, "SELECT id FROM salons WHERE vendor_id = ?", vendorId);
                            if (byVendor == null) {
                                throw new SQLException("Salon id " + oldId
                                        + " collides with a different row in Neon");
                            }
                            ids.put(oldId, byVendor);
                            present++;
                            continue;
                        }
                    }
                }
                ids.put(oldId, oldId);
                inserted++;
            }
        }

        STATS.put("salons", new int[]{read, inserted, present, unresolved});
        return ids;
    }

    private static Map<Long, Long> copyServices(Connection src, Connection dst, Map<Long, Long> salons)
            throws SQLException {
        String select = "SELECT id, name, description, price, duration_minutes, category, active, " +
                "salon_id, created_at FROM salon_services ORDER BY id";
        Map<Long, Long> ids = new HashMap<>();
        int read = 0, inserted = 0, present = 0, unresolved = 0;

        try (Statement st = src.createStatement(); ResultSet rs = st.executeQuery(select)) {
            while (rs.next()) {
                read++;
                long oldId = rs.getLong("id");
                Long salonId = salons.get(rs.getLong("salon_id"));
                if (salonId == null) {
                    System.out.println("  ! service " + oldId + " skipped: salon " + rs.getLong("salon_id") + " not imported");
                    unresolved++;
                    continue;
                }

                Long existing = findId(dst, "SELECT id FROM salon_services WHERE id = ?", oldId);
                if (existing != null) {
                    ids.put(oldId, existing);
                    present++;
                    continue;
                }

                if (!dryRun) {
                    try (PreparedStatement ps = dst.prepareStatement(
                            "INSERT INTO salon_services (id, name, description, price, duration_minutes, " +
                            "category, active, salon_id, created_at) " +
                            "OVERRIDING SYSTEM VALUE VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")) {
                        ps.setLong(1, oldId);
                        ps.setString(2, rs.getString("name"));
                        ps.setString(3, rs.getString("description"));
                        ps.setBigDecimal(4, rs.getBigDecimal("price"));
                        ps.setInt(5, rs.getInt("duration_minutes"));
                        ps.setString(6, rs.getString("category"));
                        ps.setBoolean(7, rs.getBoolean("active"));
                        ps.setLong(8, salonId);
                        ps.setObject(9, timestamp(rs, "created_at"));

                        if (ps.executeUpdate() == 0) {
                            Long byId = findId(dst, "SELECT id FROM salon_services WHERE id = ?", oldId);
                            if (byId == null) {
                                throw new SQLException("Service id " + oldId + " could not be inserted");
                            }
                            ids.put(oldId, byId);
                            present++;
                            continue;
                        }
                    }
                }
                ids.put(oldId, oldId);
                inserted++;
            }
        }

        STATS.put("salon_services", new int[]{read, inserted, present, unresolved});
        return ids;
    }

    private static void copyBookings(Connection src, Connection dst, Map<Long, Long> users,
                                     Map<Long, Long> salons, Map<Long, Long> services) throws SQLException {
        String select = "SELECT id, customer_id, salon_id, service_id, booking_date, start_time, end_time, " +
                "price_at_booking, status, created_at FROM bookings ORDER BY id";
        int read = 0, inserted = 0, present = 0, unresolved = 0;

        try (Statement st = src.createStatement(); ResultSet rs = st.executeQuery(select)) {
            while (rs.next()) {
                read++;
                long oldId = rs.getLong("id");
                Long customerId = users.get(rs.getLong("customer_id"));
                Long salonId = salons.get(rs.getLong("salon_id"));
                Long serviceId = services.get(rs.getLong("service_id"));

                if (customerId == null || salonId == null || serviceId == null) {
                    System.out.println("  ! booking " + oldId + " skipped: a referenced user/salon/service was not imported");
                    unresolved++;
                    continue;
                }

                Long existing = findId(dst, "SELECT id FROM bookings WHERE id = ?", oldId);
                if (existing != null) {
                    present++;
                    continue;
                }

                if (!dryRun) {
                    try (PreparedStatement ps = dst.prepareStatement(
                            "INSERT INTO bookings (id, customer_id, salon_id, service_id, booking_date, " +
                            "start_time, end_time, price_at_booking, status, created_at) " +
                            "OVERRIDING SYSTEM VALUE VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")) {
                        ps.setLong(1, oldId);
                        ps.setLong(2, customerId);
                        ps.setLong(3, salonId);
                        ps.setLong(4, serviceId);
                        ps.setObject(5, date(rs, "booking_date"));
                        ps.setObject(6, time(rs, "start_time"));
                        ps.setObject(7, time(rs, "end_time"));
                        ps.setBigDecimal(8, rs.getBigDecimal("price_at_booking"));
                        ps.setString(9, rs.getString("status"));
                        ps.setObject(10, timestamp(rs, "created_at"));

                        if (ps.executeUpdate() == 0) {
                            Long byId = findId(dst, "SELECT id FROM bookings WHERE id = ?", oldId);
                            if (byId == null) {
                                throw new SQLException("Booking id " + oldId + " could not be inserted");
                            }
                            present++;
                            continue;
                        }
                    }
                }
                inserted++;
            }
        }

        STATS.put("bookings", new int[]{read, inserted, present, unresolved});
    }

    // ------------------------------------------------------------- utilities

    private static void resetSequences(Connection dst) throws SQLException {
        for (String table : List.of("users", "salons", "salon_services", "bookings")) {
            String sql = "SELECT setval(pg_get_serial_sequence('" + table + "', 'id'), " +
                    "COALESCE((SELECT MAX(id) FROM " + table + "), 1), " +
                    "EXISTS (SELECT 1 FROM " + table + "))";
            try (Statement st = dst.createStatement()) {
                st.executeQuery(sql).close();
            }
        }
    }

    private static void printSummary(Connection dst) throws SQLException {
        System.out.println();
        System.out.println("Import summary");
        System.out.printf("  %-15s %7s %9s %12s %10s%n",
                "table", "in H2", "inserted", "already in DB", "unresolved");
        int readTotal = 0, insertTotal = 0, presentTotal = 0, unresolvedTotal = 0;
        for (Map.Entry<String, int[]> e : STATS.entrySet()) {
            int[] s = e.getValue();
            readTotal += s[0];
            insertTotal += s[1];
            presentTotal += s[2];
            unresolvedTotal += s[3];
            System.out.printf("  %-15s %7d %9d %12d %10d%n", e.getKey(), s[0], s[1], s[2], s[3]);
        }
        System.out.printf("  %-15s %7d %9d %12d %10d%n",
                "TOTAL", readTotal, insertTotal, presentTotal, unresolvedTotal);

        System.out.println();
        System.out.println("Neon row counts" + (dryRun ? " (transaction will be rolled back)" : ""));
        for (String table : List.of("users", "salons", "salon_services", "bookings")) {
            System.out.printf("  %-15s %d%n", table, count(dst, "SELECT COUNT(*) FROM " + table));
        }

        long orphans = count(dst, """
                SELECT COUNT(*) FROM bookings b
                WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = b.customer_id)
                   OR NOT EXISTS (SELECT 1 FROM salons s WHERE s.id = b.salon_id)
                   OR NOT EXISTS (SELECT 1 FROM salon_services v WHERE v.id = b.service_id)
                """);
        long orphanSalons = count(dst,
                "SELECT COUNT(*) FROM salons s WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.id = s.vendor_id)");
        System.out.println("  broken booking references = " + orphans);
        System.out.println("  salons without a vendor  = " + orphanSalons);

        if (!dryRun) {
            System.out.println();
            System.out.println("Identity sequences advanced past the imported ids.");
        }
    }

    private static Long findId(Connection c, String sql, Object param) throws SQLException {
        try (PreparedStatement ps = c.prepareStatement(sql)) {
            if (param instanceof Long v) {
                ps.setLong(1, v);
            } else {
                ps.setString(1, (String) param);
            }
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getLong(1) : null;
            }
        }
    }

    private static long count(Connection c, String sql) throws SQLException {
        try (Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            return rs.next() ? rs.getLong(1) : 0L;
        }
    }

    private static LocalDateTime timestamp(ResultSet rs, String column) throws SQLException {
        java.sql.Timestamp value = rs.getTimestamp(column);
        return value == null ? null : value.toLocalDateTime();
    }

    private static LocalTime time(ResultSet rs, String column) throws SQLException {
        java.sql.Time value = rs.getTime(column);
        return value == null ? null : value.toLocalTime();
    }

    private static LocalDate date(ResultSet rs, String column) throws SQLException {
        java.sql.Date value = rs.getDate(column);
        return value == null ? null : value.toLocalDate();
    }

    private static String env(String name, String fallback) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? fallback : value;
    }

    private static String require(String name) {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException("Missing environment variable " + name
                    + " (run scripts/migrate-h2-to-neon.sh, which reads it from .env)");
        }
        return value;
    }
}
