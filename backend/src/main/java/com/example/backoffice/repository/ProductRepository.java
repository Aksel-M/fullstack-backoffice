package com.example.backoffice.repository;

import com.example.backoffice.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByNameContainingIgnoreCase(String name);
    List<Product> findByCategoryIgnoreCase(String category);
    Page<Product> findAll(Pageable pageable);
    List<Product> findByNameContainingIgnoreCaseOrCategoryIgnoreCase(String name, String category);
}
