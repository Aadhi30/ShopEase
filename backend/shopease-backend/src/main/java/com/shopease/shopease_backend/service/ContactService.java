
package com.shopease.shopease_backend.service;

import org.springframework.stereotype.Service;
import com.shopease.shopease_backend.dto.ContactRequest;
import com.shopease.shopease_backend.entity.ContactMessage;
import com.shopease.shopease_backend.repository.ContactMessageRepository;

@Service
public class ContactService {

    private final ContactMessageRepository contactRepository;

    public ContactService(ContactMessageRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    public ContactMessage saveMessage(ContactRequest request) {
        ContactMessage contact = new ContactMessage();

        contact.setName(request.getName().trim());
        contact.setEmail(request.getEmail().trim());
        contact.setSubject(request.getSubject().trim());
        contact.setMessage(request.getMessage().trim());

        return contactRepository.save(contact);
    }
}
