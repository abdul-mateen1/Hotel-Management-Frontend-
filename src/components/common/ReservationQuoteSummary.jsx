// src/components/booking/ReservationQuoteSummary.jsx
export default function ReservationQuoteSummary({ quote }) {
  if (!quote) return null;

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <h3 className="text-base font-semibold text-gray-900">
        Reservation Summary
      </h3>
      <div className="grid grid-cols-1 gap-1 text-sm text-gray-700 sm:grid-cols-2">
        <p>Check-in: {quote.checkInDate}</p>
        <p>Check-out: {quote.checkOutDate}</p>
        <p>Nights: {quote.numberOfNights}</p>
        <p>Total capacity: {quote.totalCapacity}</p>
        <p>Requested guests: {quote.requestedGuests}</p>
      </div>

      <div className="space-y-2 border-t border-gray-200 pt-2">
        {quote.rooms?.map((room) => (
          <div
            key={room.roomId}
            className="rounded border border-gray-200 bg-white p-3 text-sm"
          >
            <p className="font-medium text-gray-900">
              Room {room.roomNumber} — {room.roomTypeName}
            </p>
            <p className="text-gray-600">
              Price per night: ${room.pricePerNight}
            </p>
            <p className="text-gray-600">Subtotal: ${room.subTotal}</p>
            <p className="text-gray-700">
              Status: {room.isAvailable ? "Available" : "Unavailable"}
            </p>
            {room.conflictReason && (
              <p className="text-red-500">{room.conflictReason}</p>
            )}
          </div>
        ))}
      </div>

      <h4 className="border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
        Total: ${quote.totalAmount}
      </h4>
    </div>
  );
}