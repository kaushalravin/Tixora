package com.kaushal.tixora.repositories;

import com.kaushal.tixora.domain.entities.Ticket;
import com.kaushal.tixora.domain.entities.TicketType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, UUID> {
    int countByTicketTypeId(UUID id);
}
