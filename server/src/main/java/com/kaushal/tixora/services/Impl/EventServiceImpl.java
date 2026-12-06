package com.kaushal.tixora.services.Impl;

import com.kaushal.tixora.domain.CreateEventRequest;
import com.kaushal.tixora.domain.UpdateEventRequest;
import com.kaushal.tixora.domain.UpdateTicketTypeRequest;
import com.kaushal.tixora.domain.entities.Event;
import com.kaushal.tixora.domain.entities.EventStatusEnum;
import com.kaushal.tixora.domain.entities.TicketType;
import com.kaushal.tixora.domain.entities.User;
import com.kaushal.tixora.exceptions.EventNotFoundException;
import com.kaushal.tixora.exceptions.EventUpdateException;
import com.kaushal.tixora.exceptions.TicketTypeNotFoundException;
import com.kaushal.tixora.exceptions.UserNotFoundException;
import com.kaushal.tixora.repositories.EventRepository;
import com.kaushal.tixora.repositories.UserRepository;
import com.kaushal.tixora.services.EventService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;

import org.springframework.data.domain.Pageable;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public Event createEventForOrganizer(UUID organizerId, CreateEventRequest event) {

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
    public Page<Event> listEventsForOrganizer(UUID organizerId, Pageable pageable) {
        Page<Event> eventPage=eventRepository.findByOrganizer_Id(organizerId,pageable);
        return eventPage;
    }

    @Override
    public Optional<Event> getEventByIdForOrganizer(UUID eventId, UUID organizerId) {
        Optional<Event> optionalEvent=eventRepository.findByIdAndOrganizer_Id(eventId,organizerId);
        return optionalEvent;
    }

    @Override
    @Transactional
    public Event updateEventForOrganizer(UUID organizerId, UUID id, UpdateEventRequest event) {
        if(id==null){
            throw new EventUpdateException("event id cannot be null");
        }

        if(!event.getId().equals(id)){
            throw new EventUpdateException("Cannot change the ID of the event");
        }

        Event existingEvent=eventRepository.findByIdAndOrganizer_Id(id,organizerId)
                .orElseThrow(()-> new EventNotFoundException("Event not found"));

        existingEvent.setName(event.getName());
        existingEvent.setVenue(event.getVenue());
        existingEvent.setStart(event.getStart());
        existingEvent.setEnd(event.getEnd());
        existingEvent.setSalesStart(event.getSalesStart());
        existingEvent.setSalesEnd(event.getSalesEnd());
        existingEvent.setStatus(event.getStatus());

        Set<UUID> requestTicketTypesSet=event.getTicketTypes().stream()
                .map(UpdateTicketTypeRequest::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        //removing the ticket types that are not present in the request
        existingEvent.getTicketTypes()
                .removeIf(exitingTicketType->
                        !requestTicketTypesSet.contains(exitingTicketType.getId())
                );

        Map<UUID,TicketType> existingTicketTypesIndex=existingEvent.getTicketTypes().stream()
                .collect(Collectors.toMap(TicketType::getId, Function.identity()));

        for(UpdateTicketTypeRequest ticketType:event.getTicketTypes()){
            if(ticketType.getId()==null){
                //creation
                TicketType ticketTypeToCreate=new TicketType();
                ticketTypeToCreate.setName(ticketType.getName());
                ticketTypeToCreate.setDescription(ticketType.getDescription());
                ticketTypeToCreate.setPrice(ticketType.getPrice());
                ticketTypeToCreate.setTotalAvailable(ticketType.getTotalAvailable());
                ticketTypeToCreate.setEvent(existingEvent);
                existingEvent.getTicketTypes().add(ticketTypeToCreate);

            }
            else if(existingTicketTypesIndex.containsKey(ticketType.getId())){
                //updation of existing ticketType
                TicketType existingTicketType = existingTicketTypesIndex.get(ticketType.getId());
                existingTicketType.setName(ticketType.getName());
                existingTicketType.setDescription(ticketType.getDescription());
                existingTicketType.setPrice(ticketType.getPrice());
                existingTicketType.setTotalAvailable(ticketType.getTotalAvailable());
            }
            else{
                throw new TicketTypeNotFoundException(
                        String.format("Ticket type of %s id does not exist",ticketType.getId())
                );
            }
        }

        return eventRepository.save(existingEvent);
    }

    @Override
    public void deleteEventForOrganizer(UUID organizerId, UUID id) {
        eventRepository.findByIdAndOrganizer_Id(id,organizerId).ifPresent(
                eventRepository::delete
        );
    }

    @Override
    public Page<Event> listPublishedEvents(Pageable pageable) {
        return eventRepository.findByStatus(EventStatusEnum.PUBLISHED,pageable);
    }

    @Override
    public Page<Event> searchPublishedEvents(String searchTerm, Pageable pageable) {
        return eventRepository.searchPublishedEvents(EventStatusEnum.PUBLISHED,searchTerm,pageable);
    }

    @Override
    public Optional<Event> getPublishedEventById(UUID id) {
        return eventRepository.findByIdAndStatus(id,EventStatusEnum.PUBLISHED);
    }
}
