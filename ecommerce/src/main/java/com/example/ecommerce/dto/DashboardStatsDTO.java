package com.example.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {
    private long totalTenants;
    private long totalProducts;
    private long totalOrders;
    private double totalRevenue;
    private long totalUsers;
}