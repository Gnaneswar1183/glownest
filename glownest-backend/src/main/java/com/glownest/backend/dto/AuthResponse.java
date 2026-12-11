package com.glownest.backend.dto;

import com.glownest.backend.entity.UserRole;

public record AuthResponse(
        String token,
        String tokenType,
        Long userId,
        String fullName,
        String email,
        UserRole role
) {}