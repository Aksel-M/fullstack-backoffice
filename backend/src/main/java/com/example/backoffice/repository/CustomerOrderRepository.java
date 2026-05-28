package com.example.backoffice.repository;

import com.example.backoffice.entity.CustomerOrder;
import com.example.backoffice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findByUser(User user);
    List<CustomerOrder> findByUserId(Long userId);
}
