package com.example.ecommerce.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http.csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/hello").permitAll()
                        .requestMatchers("/tenants/public").permitAll()
                        .requestMatchers("/shop/**").authenticated()
                        .requestMatchers("/auth/**").authenticated()
                        .requestMatchers("/admin/**").hasRole("PLATFORM_ADMIN")
                        .requestMatchers("/tenants/**").hasRole("PLATFORM_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/{tenant}/products/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/{tenant}/products/**").hasRole("TENANT_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/{tenant}/products/**").hasRole("TENANT_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/{tenant}/products/**").hasRole("TENANT_ADMIN")
                        .requestMatchers("/{tenant}/orders/**").hasAnyRole("USER","TENANT_ADMIN")
                        .requestMatchers("/{tenant}/products/**").authenticated()
                        .requestMatchers("/{tenant}/users/**").hasAnyRole("USER","TENANT_ADMIN")
                        .requestMatchers("/{tenant}/favourites/**").hasAnyRole("USER","TENANT_ADMIN")
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt ->
                        jwt.jwtAuthenticationConverter(jwtAuthenticationConverter())
                ));

        return http.build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            Map<String, Object> realmAccess = jwt.getClaim("realm_access");
            if(realmAccess != null && realmAccess.containsKey("roles")) {
                List<String> roles = (List<String>) realmAccess.get("roles");
                return roles.stream()
                        .map(r -> new SimpleGrantedAuthority("ROLE_" + r))
                        .collect(Collectors.toList());
            }
            return List.of();
        });

        return converter;
    }
}
