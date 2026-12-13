
package com.shopease.shopease_backend.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.shopease.shopease_backend.service.AdminDetailsService;


import jakarta.servlet.DispatcherType;
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Configure admin username/password authentication.
    @Bean
    public DaoAuthenticationProvider adminAuthenticationProvider(
            AdminDetailsService adminDetailsService,
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(adminDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    // Prevent the JWT filter from being registered twice.
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            jwtFilterRegistration(
                    JwtAuthenticationFilter jwtAuthenticationFilter) {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(jwtAuthenticationFilter);

        registration.setEnabled(false);

        return registration;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter,
            DaoAuthenticationProvider adminAuthenticationProvider)
            throws Exception {

        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())

            .authorizeHttpRequests(auth -> auth
            		
            .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
            
                .requestMatchers("/api/setup/**").denyAll()

                // Public product viewing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/products",
                    "/api/products/**"
                ).permitAll()

                // Admin-only endpoints
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                
             // Customer can access their own order items
                .requestMatchers(
                	    HttpMethod.GET,
                	    "/api/orders/*/items"
                	).hasRole("CUSTOMER")
             
             // Customer can access their own order summary
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/orders/*/summary"
                ).hasRole("CUSTOMER")
                
             // Admin-only order viewing
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/orders",
                    "/api/orders/**"
                ).hasRole("ADMIN")
                
                .requestMatchers(
                	    HttpMethod.PATCH,
                	    "/api/orders/**"
                	).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/products",
                    "/api/products/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/products/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/products/**"
                ).hasRole("ADMIN")

                // Public cart and test endpoints
                .requestMatchers("/api/cart/**").hasRole("CUSTOMER")
                .requestMatchers("/api/test").permitAll()

                // Public contact and checkout endpoints
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/contact"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/orders/checkout"
                ).hasRole("CUSTOMER")

                // Customer registration and login
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/customers/register"
                ).permitAll()

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/customers/login"
                ).permitAll()

                // Everything else requires authentication
                .anyRequest().authenticated()
            )

            // Admin username/password authentication
            .httpBasic(Customizer.withDefaults())
            .authenticationProvider(adminAuthenticationProvider)

            // Customer JWT authentication
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
    
}
    

//@Bean
//public org.springframework.boot.CommandLineRunner resetAdminPassword(
//        com.shopease.shopease_backend.repository.AdminRepository adminRepository,
//        PasswordEncoder passwordEncoder) {
//
//    return args -> {
//        adminRepository.findByUsername("admin").ifPresent(admin -> {
//            admin.setPassword(passwordEncoder.encode("ChangeMe123!"));
//            adminRepository.save(admin);
//            System.out.println("Admin password reset completed.");
//        });
//    };



