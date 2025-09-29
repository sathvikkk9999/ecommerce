package com.example.ecommerce.util;

import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class JwtUtils {

    public static List<String> getRoles(Jwt jwt, String clientId) {
        Object realmAccessObj = jwt.getClaim("realm_access");
        if(realmAccessObj instanceof Map) {
            Map<String, Object> realmAccess = (Map<String, Object>) realmAccessObj;
            Object rolesObj = realmAccess.get("roles");
            if(rolesObj instanceof List) {
                List<?> rolesList = (List<?>) rolesObj;
                return rolesList.stream()
                        .map(Object::toString)
                        .collect(Collectors.toList());
            }
        }
        return Collections.emptyList();
    }


    public static String getUsername(Jwt jwt) {
        return jwt.getClaimAsString("preferred_username");
    }

//    public static String getTenant(Jwt jwt) {
//        return jwt.getClaimAsString("tenant");
//    }
}
