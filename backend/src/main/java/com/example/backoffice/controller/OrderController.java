package com.example.backoffice.controller;

import com.example.backoffice.dto.OrderRequest;
import com.example.backoffice.entity.CustomerOrder;
import com.example.backoffice.entity.Product;
import com.example.backoffice.entity.User;
import com.example.backoffice.repository.CustomerOrderRepository;
import com.example.backoffice.repository.ProductRepository;
import com.example.backoffice.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final CustomerOrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderController(CustomerOrderRepository orderRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderRequest request,
                                         Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        Product product = productRepository.findById(request.getProductId()).orElse(null);
        if (product == null) return ResponseEntity.badRequest().body("Produit introuvable");

        int qty = request.getQuantite() != null ? request.getQuantite() : 1;
        if (product.getStockQuantity() < qty) {
            return ResponseEntity.badRequest().body("Stock insuffisant");
        }

        CustomerOrder order = new CustomerOrder();
        order.setUser(currentUser);
        order.setProduct(product);
        order.setQuantite(qty);
        order.setTotalAmount(product.getPrice() * qty);
        order.setStatus(CustomerOrder.OrderStatus.PENDING);

        product.setStockQuantity(product.getStockQuantity() - qty);
        productRepository.save(product);

        return ResponseEntity.status(HttpStatus.CREATED).body(orderRepository.save(order));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<?> getMyOrders(Authentication authentication) {
        User currentUser = (User) authentication.getPrincipal();
        List<CustomerOrder> orders = orderRepository.findByUser(currentUser);
        return ResponseEntity.ok(orders);
    }
}
