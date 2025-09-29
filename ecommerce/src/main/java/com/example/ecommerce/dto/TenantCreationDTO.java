package com.example.ecommerce.dto;

import lombok.Data;

@Data
public class TenantCreationDTO {
    private String tenantName;
    private String displayName;
    private String description;
    private String adminUsername;
    private String adminEmail;
    private String adminPassword;
}