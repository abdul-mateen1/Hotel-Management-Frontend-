import AvailabilityDatePicker from "@/components/common/AvailabilityDatePicker";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputInput,
} from "@/components/ui/number-input";
import AvailableRoomGrid from "./AvailableRoomGrid";
import ReservationQuoteSummary from "./ReservationQuoteSummary";

export default function RoomSelectionStep({
  roomData,
  roomTypesDetails,
  selectedRoomType,
  selectedRoomOption,
  isLoadingRoomTypes,
  price,
  maxAdults,
  maxChildren,
  availableRooms,
  selectedRoomIds,
  isCheckingAvailability,
  isQuoting,
  availabilityError,
  quote,
  errorMsg,
  loading,
  inputClass,
  labelClass,
  onRoomTypeChange,
  onDatesChange,
  onNumberChange,
  onToggleRoom,
  onCheckAvailability,
  onGetQuote,
  onBack,
  onCancel,
  onSubmit,
}) {
  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white shadow-xl">
      <div className="rounded-t-xl bg-orange-500 px-6 py-5">
        <h2 className="text-xl font-semibold text-white">Book your Room</h2>
        <p className="mt-1 text-sm text-gray-100">Choose your comfort.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="roomType" className={labelClass}>
              Select Room <span className="text-red-500">*</span>
            </label>
            <Combobox
              className={inputClass}
              items={roomTypesDetails}
              value={selectedRoomType}
              onValueChange={onRoomTypeChange}
            >
              <ComboboxInput
                id="roomType"
                aria-label="Room type"
                placeholder={
                  isLoadingRoomTypes
                    ? "Loading room types..."
                    : "Select a room type"
                }
              />
              <ComboboxContent>
                <ComboboxEmpty>
                  {isLoadingRoomTypes ? "Loading..." : "No room types found."}
                </ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div>
            <label htmlFor="price" className={labelClass}>
              Price($) : <span className="text-red-500">*</span>
            </label>
            <input
              id="price"
              name="price"
              type="text"
              placeholder="$00"
              value={price}
              readOnly
              className={inputClass}
              required
            />
          </div>
        </div>

        <AvailabilityDatePicker
          roomId={selectedRoomOption?.roomId}
          checkInDate={roomData.checkInDate}
          checkOutDate={roomData.checkOutDate}
          onChangeDates={onDatesChange}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="numberOfChildren" className={labelClass}>
              Number of Children <span className="text-red-500">*</span>
            </label>
            <NumberInput
              id="numberOfChildren"
              name="numberOfChildren"
              min={0}
              max={maxChildren}
              className="w-full max-w-48"
              value={roomData.numberOfChildren}
              onValueChange={onNumberChange("numberOfChildren")}
              required
            >
              <NumberInputGroup>
                <NumberInputDecrement />
                <NumberInputInput aria-label="Number of children" />
                <NumberInputIncrement />
              </NumberInputGroup>
            </NumberInput>
          </div>

          <div>
            <label htmlFor="numberOfAdults" className={labelClass}>
              Number of Adults <span className="text-red-500">*</span>
            </label>
            <NumberInput
              id="numberOfAdults"
              name="numberOfAdults"
              min={1}
              max={maxAdults}
              className="w-full max-w-48"
              value={roomData.numberOfAdults}
              onValueChange={onNumberChange("numberOfAdults")}
              required
            >
              <NumberInputGroup>
                <NumberInputDecrement />
                <NumberInputInput aria-label="Number of adults" />
                <NumberInputIncrement />
              </NumberInputGroup>
            </NumberInput>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onCheckAvailability}
            disabled={isCheckingAvailability}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:opacity-50"
          >
            {isCheckingAvailability ? "Checking rooms..." : "Check Availability"}
          </button>

          {availableRooms.length > 0 && (
            <button
              type="button"
              onClick={onGetQuote}
              disabled={selectedRoomIds.length === 0 || isQuoting}
              className="rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
            >
              {isQuoting
                ? "Calculating quote..."
                : `Get Quote (${selectedRoomIds.length})`}
            </button>
          )}
        </div>

        {availabilityError && (
          <p className="text-sm text-red-500">{availabilityError}</p>
        )}

        <AvailableRoomGrid
          rooms={availableRooms}
          selectedRoomIds={selectedRoomIds}
          onToggleRoom={onToggleRoom}
        />

        <ReservationQuoteSummary quote={quote} />

        {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}

        <div className="mt-2 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-100"
          >
            Back
          </button>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-900 transition hover:bg-gray-800 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                loading || !quote?.isAvailable || selectedRoomIds.length === 0
              }
              className="rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}