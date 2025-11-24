import React from "react";
import { useParams } from "react-router-dom";
import TabEvent from "../../components/common/TabEvent.jsx";
import EventAttendance from "../../components/layouts/event/EventAttendance.jsx";

export default function EventAttendancePage() {
    const { id: eventId } = useParams();

    return (
        <div>
            <TabEvent activeTab="attendance" eventId={eventId} />
            <div className="p-4">
                <EventAttendance eventId={eventId} />
            </div>
        </div>
    );
}
