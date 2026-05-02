// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RevenueSplit {
    address public platform;

    struct Booking {
        address owner;
        address serviceProvider;
        uint256 amount;
        uint256 ownerPercent;
        uint256 platformPercent;
        uint256 servicePercent;
        bool paid;
        bool serviceJobComplete;
        bool servicePaid;
    }

    mapping(uint256 => Booking) public bookings;
    uint256 public bookingCount;

    event BookingCreated(
        uint256 bookingId,
        address owner,
        address serviceProvider,
        uint256 ownerPercent,
        uint256 platformPercent,
        uint256 servicePercent
    );

    event PaymentDistributed(
        uint256 bookingId,
        uint256 ownerAmount,
        uint256 platformAmount,
        uint256 serviceAmount
    );
    
    event ServicePaymentReleased(
        uint256 bookingId,
        uint256 serviceAmount
    );

    constructor() {
        platform = msg.sender;
    }

    function createBooking(
        address _owner,
        address _serviceProvider,
        uint256 _ownerPercent,
        uint256 _platformPercent,
        uint256 _servicePercent
    ) public returns (uint256) {
        require(_ownerPercent + _platformPercent + _servicePercent == 100, "Percentages must equal 100");
        
        bookingCount++;

        bookings[bookingCount] = Booking({
            owner: _owner,
            serviceProvider: _serviceProvider,
            amount: 0,
            ownerPercent: _ownerPercent,
            platformPercent: _platformPercent,
            servicePercent: _servicePercent,
            paid: false,
            serviceJobComplete: false,
            servicePaid: false
        });

        emit BookingCreated(bookingCount, _owner, _serviceProvider, _ownerPercent, _platformPercent, _servicePercent);
        return bookingCount;
    }

    function payAndSplit(uint256 bookingId) public payable {
        Booking storage booking = bookings[bookingId];

        require(!booking.paid, "Already paid");
        require(msg.value > 0, "No payment sent");

        booking.amount = msg.value;
        booking.paid = true;

        uint256 ownerShare = (msg.value * booking.ownerPercent) / 100;
        uint256 platformShare = (msg.value * booking.platformPercent) / 100;
        uint256 serviceShare = msg.value - ownerShare - platformShare;

        // Owner and platform receive immediately
        payable(booking.owner).transfer(ownerShare);
        payable(platform).transfer(platformShare);

        // Service provider share is held in the contract until job is marked complete
        // serviceShare remains in contract balance until releaseServicePayment() is called

        emit PaymentDistributed(
            bookingId,
            ownerShare,
            platformShare,
            serviceShare // Escrowed in contract, not yet sent
        );
    }
    
    function markJobComplete(uint256 bookingId) public {
        Booking storage booking = bookings[bookingId];
        require(booking.paid, "Booking not paid");
        require(!booking.serviceJobComplete, "Job already complete");
        require(msg.sender == booking.owner || msg.sender == platform, "Only owner or platform can mark complete");
        
        booking.serviceJobComplete = true;
    }

    function releaseServicePayment(uint256 bookingId) public {
        Booking storage booking = bookings[bookingId];
        require(booking.paid, "Booking not paid");
        require(booking.serviceJobComplete, "Job not marked complete");
        require(!booking.servicePaid, "Service already paid");
        
        booking.servicePaid = true;
        
        uint256 ownerShare = (booking.amount * booking.ownerPercent) / 100;
        uint256 platformShare = (booking.amount * booking.platformPercent) / 100;
        uint256 serviceShare = booking.amount - ownerShare - platformShare;
        
        payable(booking.serviceProvider).transfer(serviceShare);
        
        emit ServicePaymentReleased(bookingId, serviceShare);
    }
}
