// src/components/booking/AvailableRoomGrid.jsx
export default function AvailableRoomGrid({
  rooms,
  selectedRoomIds,
  onToggleRoom,
}) {
  if (!rooms.length) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {rooms.map((room) => (
        <label
          key={room.roomId}
          className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-gray-200 p-4 transition hover:border-orange-400"
        >
          <div className="space-y-1">
            <h3 className="font-semibold text-gray-900">
              Room {room.roomNumber}
            </h3>
            <p className="text-sm text-gray-600">{room.roomTypeName}</p>
            <p className="text-sm text-gray-600">
              Capacity: {room.capacity} guests
            </p>
            <p className="text-sm text-gray-600">Floor: {room.floorNumber}</p>
            <p className="text-sm font-medium text-gray-800">
              ${room.pricePerNight} per night
            </p>
            <p className="text-sm text-gray-700">
              {room.numberOfNights} nights — ${room.estimatedTotalPrice}
            </p>
          </div>

          <input
            type="checkbox"
            checked={selectedRoomIds.includes(room.roomId)}
            onChange={(e) => onToggleRoom(room.roomId, e.target.checked)}
            className="mt-1 h-4 w-4 accent-orange-500"
          />
        </label>
      ))}
    </div>
  );
}