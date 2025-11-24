import React from "react";
import { useParams } from "react-router-dom";
import EventAttendance from "../../components/layouts/event/EventAttendance.jsx";

export default function EventAttendancePage() {
    const { eventId } = useParams(); // <-- đây mới là lấy được param
    console.log("eventId in page:", eventId); // kiểm tra
    return <EventAttendance eventId={eventId} />;
}
