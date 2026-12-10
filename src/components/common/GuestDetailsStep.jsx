// src/components/booking/GuestDetailsStep.jsx
import NationalityDropDown from "@/components/common/NationalityDropDown";

export default function GuestDetailsStep({
  data,
  onChange,
  onBack,
  onNext,
  inputClass,
  labelClass,
}) {
  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white shadow-xl">
      <div className="rounded-t-xl bg-orange-500 px-6 py-5">
        <h2 className="text-xl font-semibold text-white">Guest Profile</h2>
        <p className="mt-1 text-sm text-gray-100">
          Identity and contact details for check-in.
        </p>
      </div>

      <div className="space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="guestFirstName" className={labelClass}>
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              id="guestFirstName"
              name="firstName"
              value={data.firstName}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="guestLastName" className={labelClass}>
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              id="guestLastName"
              name="lastName"
              value={data.lastName}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="guestEmail" className={labelClass}>
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="guestEmail"
              name="email"
              type="email"
              value={data.email}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone <span className="text-red-500">*</span>
            </label>
            <input
              id="phone"
              name="phone"
              value={data.phone}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cnic" className={labelClass}>
              CNIC <span className="text-red-500">*</span>
            </label>
            <input
              id="cnic"
              name="cnic"
              value={data.cnic}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="passportNumber" className={labelClass}>
              Passport Number
            </label>
            <input
              id="passportNumber"
              name="passportNumber"
              value={data.passportNumber}
              onChange={onChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="address" className={labelClass}>
              Address <span className="text-red-500">*</span>
            </label>
            <input
              id="address"
              name="address"
              value={data.address}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="nationality" className={labelClass}>
              Nationality <span className="text-red-500">*</span>
            </label>
            <NationalityDropDown
              name="nationality"
              value={data.nationality}
              onChange={onChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-between border-t border-gray-100 pt-6">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-100"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}