package com.kaushal.tixora.services.Impl;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.domain.entities.TicketType;
import com.kaushal.tixora.domain.entities.User;
import com.kaushal.tixora.exceptions.UserNotFoundException;
import com.kaushal.tixora.repositories.EventRepository;
import com.kaushal.tixora.repositories.UserRepository;
import com.kaushal.tixora.services.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;

import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @Override
    public Event createEvent(UUID organizerId, CreateEventRequest event) {

        User organizer = userRepository.findById(organizerId)
                .orElseThrow(()-> new UserNotFoundException(
                        String.format("User with ID %s not found.",organizerId)
                ));

        Event eventToCreate=new Event();

        List<TicketType> ticketTypeList=event.getTicketTypes().stream().map((ticketType)->{
            TicketType ticketTypeToCreate=new TicketType();
            ticketTypeToCreate.setName(ticketType.getName());
            ticketTypeToCreate.setTotalAvailable(ticketType.getTotalAvailable());
            ticketTypeToCreate.setPrice(ticketType.getPrice());
            ticketTypeToCreate.setDescription(ticketType.getDescription());
            ticketTypeToCreate.setEvent(eventToCreate);
            return ticketTypeToCreate;
        }).toList();


        eventToCreate.setName(event.getName());
        eventToCreate.setStart(event.getStart());
        eventToCreate.setEnd(event.getEnd());
        eventToCreate.setVenue(event.getVenue());
        eventToCreate.setSalesStart(event.getSalesStart());
        eventToCreate.setSalesEnd(event.getSalesEnd());
        eventToCreate.setStatus(event.getStatus());
        eventToCreate.setOrganizer(organizer);
        eventToCreate.setTicketTypes(ticketTypeList);

        Event createdEvent= eventRepository.save(eventToCreate);
        return createdEvent;

    }

    @Override
    public Page<Event> listEvents(UUID organizerId, Pageable pageable) {
        Page<Event> eventPage=eventRepository.findByOrganizer_Id(organizerId,pageable);
        return eventPage;
    }

    @Override
    public Optional<Event> getEventById(UUID eventId, UUID organizerId) {
        Optional<Event> optionalEvent=eventRepository.findByIdAndOrganizer_Id(eventId,organizerId);
        return optionalEvent;
    }
}
