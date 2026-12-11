package com.glownest.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/v1/vendor/test")
    public String vendorTest() {
        return "Vendor access granted!";
    }

    @GetMapping("/api/v1/customer/test")
    public String customerTest() {
        return "Customer access granted!";
    }
}