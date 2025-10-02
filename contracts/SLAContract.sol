// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SLAContract {
    enum Priority { Low, Medium, High, Critical }
    enum Status { Open, InProgress, Resolved, Closed }

    struct SLA {
        string ticketId;
        Priority priority;
        uint256 slaMinutes;
        uint256 createdAt;
        Status status;
        bool isViolated;
        bool escalated;
    }

    mapping(string => SLA) private ticketIdToSLA;
    string[] private ticketIds;

    event SLACreated(string indexed ticketId, Priority priority, uint256 slaMinutes);
    event TicketStatusUpdated(string indexed ticketId, Status status);
    event TicketEscalated(string indexed ticketId);

    function createSLA(string memory ticketId, Priority priority, uint256 slaMinutes) external {
        require(bytes(ticketIdToSLA[ticketId].ticketId).length == 0, "SLA already exists");

        ticketIdToSLA[ticketId] = SLA({
            ticketId: ticketId,
            priority: priority,
            slaMinutes: slaMinutes,
            createdAt: block.timestamp,
            status: Status.Open,
            isViolated: false,
            escalated: false
        });

        ticketIds.push(ticketId);
        emit SLACreated(ticketId, priority, slaMinutes);
    }

    function updateTicketStatus(string memory ticketId, Status status) external {
        require(bytes(ticketIdToSLA[ticketId].ticketId).length != 0, "SLA not found");
        ticketIdToSLA[ticketId].status = status;
        emit TicketStatusUpdated(ticketId, status);
    }

    function checkSLAViolation(string memory ticketId) public returns (bool) {
        require(bytes(ticketIdToSLA[ticketId].ticketId).length != 0, "SLA not found");
        SLA storage sla = ticketIdToSLA[ticketId];
        if (sla.status == Status.Resolved || sla.status == Status.Closed) {
            return false;
        }
        uint256 deadline = sla.createdAt + (sla.slaMinutes * 60);
        if (block.timestamp > deadline) {
            sla.isViolated = true;
            return true;
        }
        return false;
    }

    function escalateTicket(string memory ticketId) external {
        require(bytes(ticketIdToSLA[ticketId].ticketId).length != 0, "SLA not found");
        SLA storage sla = ticketIdToSLA[ticketId];
        require(checkSLAViolation(ticketId), "SLA not violated");
        sla.escalated = true;
        emit TicketEscalated(ticketId);
    }

    function getSLADetails(string memory ticketId) external view returns (
        string memory,
        Priority,
        uint256,
        uint256,
        Status,
        bool,
        bool
    ) {
        require(bytes(ticketIdToSLA[ticketId].ticketId).length != 0, "SLA not found");
        SLA storage sla = ticketIdToSLA[ticketId];
        return (
            sla.ticketId,
            sla.priority,
            sla.slaMinutes,
            sla.createdAt,
            sla.status,
            sla.isViolated,
            sla.escalated
        );
    }

    function getViolatedTickets() external view returns (string[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < ticketIds.length; i++) {
            SLA storage sla = ticketIdToSLA[ticketIds[i]];
            uint256 deadline = sla.createdAt + (sla.slaMinutes * 60);
            if ((sla.status != Status.Resolved && sla.status != Status.Closed) && block.timestamp > deadline) {
                count++;
            }
        }

        string[] memory violated = new string[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < ticketIds.length; i++) {
            SLA storage sla2 = ticketIdToSLA[ticketIds[i]];
            uint256 deadline2 = sla2.createdAt + (sla2.slaMinutes * 60);
            if ((sla2.status != Status.Resolved && sla2.status != Status.Closed) && block.timestamp > deadline2) {
                violated[idx] = sla2.ticketId;
                idx++;
            }
        }
        return violated;
    }
}







