import { TextHoverEffect } from "@/components/ui/text-hover-effect";
import { Meteors } from "@/components/ui/meteors";
import { useMultiStepBooking } from "@/hooks/useMultiStepBooking";
import StepProgressBar from "./StepProgressBar";
import AccountStep from "./AccountStep";
import GuestDetailsStep from "./GuestDetailsStep";
import RoomSelectionStep from "./RoomSelectionStep";

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-gray-800 outline-none transition focus:border-orange-700 focus:ring-2 focus:ring-orange-400";
const LABEL_CLASS = "mb-1.5 block text-sm font-medium text-black";

export default function MultiForm(props) {
  const booking = useMultiStepBooking(props);

  return (
    <section className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className="relative z-10">
        <div className="mx-auto mb-6 max-w-4xl">
          <TextHoverEffect text="BOOKING" />
        </div>

        <StepProgressBar
          activeStep={booking.activeStep}
          onSelectStep={booking.goToStep}
        />

        {booking.activeStep === 1 && (
          <AccountStep
            data={booking.employeeFormData}
            onChange={booking.handleFieldChange}
            onNext={() => booking.goToStep(2)}
            inputClass={INPUT_CLASS}
            labelClass={LABEL_CLASS}
          />
        )}

        {booking.activeStep === 2 && (
          <GuestDetailsStep
            data={booking.personalData}
            onChange={booking.handleFieldChange}
            onBack={() => booking.goToStep(1)}
            onNext={() => booking.goToStep(3)}
            inputClass={INPUT_CLASS}
            labelClass={LABEL_CLASS}
          />
        )}

        {booking.activeStep === 3 && (
          <RoomSelectionStep
            roomData={booking.roomData}
            roomTypesDetails={booking.roomTypesDetails}
            selectedRoomType={booking.selectedRoomType}
            selectedRoomOption={booking.selectedRoomOption}
            isLoadingRoomTypes={booking.isLoadingRoomTypes}
            price={booking.price}
            maxAdults={booking.maxAdults}
            maxChildren={booking.maxChildren}
            availableRooms={booking.availableRooms}
            selectedRoomIds={booking.selectedRoomIds}
            isCheckingAvailability={booking.isCheckingAvailability}
            isQuoting={booking.isQuoting}
            availabilityError={booking.availabilityError}
            quote={booking.quote}
            errorMsg={booking.errorMsg}
            loading={booking.loading}
            inputClass={INPUT_CLASS}
            labelClass={LABEL_CLASS}
            onRoomTypeChange={booking.handleRoomTypeChange}
            onDatesChange={booking.handleDatesChange}
            onNumberChange={booking.handleNumberChange}
            onToggleRoom={booking.toggleRoomSelection}
            onCheckAvailability={booking.checkRoomAvailability}
            onGetQuote={booking.handleGetQuote}
            onBack={() => booking.goToStep(2)}
            onCancel={booking.onCancel}
            onSubmit={booking.handleSubmit}
          />
        )}

        {booking.activeStep !== 3 && booking.errorMsg && (
          <p className="mx-auto mt-4 max-w-4xl text-sm text-red-500">
            {booking.errorMsg}
          </p>
        )}
      </div>

      <Meteors number={50} />
    </section>
  );
}