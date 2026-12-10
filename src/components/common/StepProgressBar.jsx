const STEPS = [
  { id: 1, label: "Account" },
  { id: 2, label: "Guest Details" },
  { id: 3, label: "Room & Booking" },
];

export default function StepProgressBar({ activeStep, onSelectStep }) {
  return (
    <div className="mx-auto mb-6 flex max-w-4xl items-center justify-between gap-2">
      {STEPS.map((step) => {
        const isActive = step.id === activeStep;
        const isDone = step.id < activeStep;
        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onSelectStep(step.id)}
            className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
              isActive
                ? "border-orange-500 bg-orange-500 text-white"
                : isDone
                  ? "border-orange-300 bg-orange-50 text-orange-800"
                  : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            Step {step.id}: {step.label}
          </button>
        );
      })}
    </div>
  );
}