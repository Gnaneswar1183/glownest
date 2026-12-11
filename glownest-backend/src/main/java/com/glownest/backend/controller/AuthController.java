package com.glownest.backend.controller;

import com.glownest.backend.dto.AuthResponse;
import com.glownest.backend.dto.LoginRequest;
import com.glownest.backend.dto.RegisterRequest;
import com.glownest.backend.dto.UserResponse;
import com.glownest.backend.entity.UserRole;
import com.glownest.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register/customer")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse registerCustomer(
            @Valid @RequestBody RegisterRequest request) {

        return userService.register(request, UserRole.CUSTOMER);
    }

    @PostMapping("/register/vendor")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse registerVendor(
            @Valid @RequestBody RegisterRequest request) {

        return userService.register(request, UserRole.VENDOR);
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request) {

        return userService.login(request);
    }
}