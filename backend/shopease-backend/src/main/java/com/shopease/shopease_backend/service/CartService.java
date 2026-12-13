
package com.shopease.shopease_backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.shopease.shopease_backend.dto.CartItemRequest;
import com.shopease.shopease_backend.entity.CartItem;
import com.shopease.shopease_backend.entity.Product;
import com.shopease.shopease_backend.repository.CartItemRepository;
import com.shopease.shopease_backend.repository.ProductRepository;

import com.shopease.shopease_backend.repository.CustomerRepository;
@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;

    public CartService(
            CartItemRepository cartItemRepository,
            ProductRepository productRepository, CustomerRepository customerRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
    }

    public List<CartItem> getCart(String customerEmail) {

        String cartId = getCustomerCartId(customerEmail);

        return cartItemRepository.findByCartId(cartId);
    }

    @Transactional
    public CartItem addItem(String customerEmail, CartItemRequest request) {
    	String cartId = getCustomerCartId(customerEmail);
    	
//        validateCartId(request.getCartId());

        if (request.getProductId() == null
                || request.getQuantity() == null
                || request.getQuantity() < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "A valid product ID and quantity are required");
        }

        Product product = productRepository
                .findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        CartItem item = cartItemRepository
        		.findByCartIdAndProductId(
        		        cartId, product.getId())
                .orElse(null);

        int newQuantity = request.getQuantity();

        if (item != null) {
            newQuantity += item.getQuantity();
        } else {
            item = new CartItem();
            item.setCartId(cartId);
            item.setProduct(product);
        }

        if (newQuantity > product.getStockQuantity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Requested quantity exceeds available stock");
        }

        item.setQuantity(newQuantity);
        return cartItemRepository.save(item);
    }

    @Transactional
    public CartItem updateQuantity(
            String customerEmail, Long itemId, int quantity) {
        String cartId = getCustomerCartId(customerEmail);
//        validateCartId(cartId);

        if (quantity < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be at least 1");
        }

        CartItem item = cartItemRepository
                .findByIdAndCartId(itemId, cartId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart item not found"));

        if (quantity > item.getProduct().getStockQuantity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Requested quantity exceeds available stock");
        }

        item.setQuantity(quantity);
        return cartItemRepository.save(item);
    }

    @Transactional
    public void removeItem(String customerEmail, Long itemId) {

        String cartId = getCustomerCartId(customerEmail);
//        validateCartId(cartId);

        CartItem item = cartItemRepository
                .findByIdAndCartId(itemId, cartId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart item not found"));

        cartItemRepository.delete(item);
    }

    @Transactional
    public void clearCart(String customerEmail) {

        String cartId = getCustomerCartId(customerEmail);
    	
//        validateCartId(cartId);
        cartItemRepository.deleteAll(
                cartItemRepository.findByCartId(cartId));
    }

    
    
    public String getCustomerCartId(String customerEmail) {

        var customer = customerRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Customer account not found"
                ));

        return "customer-" + customer.getId();
    }
}
