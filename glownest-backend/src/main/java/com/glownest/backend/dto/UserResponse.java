package com.glownest.backend.dto;

import com.glownest.backend.entity.UserRole;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        UserRole role
) {}