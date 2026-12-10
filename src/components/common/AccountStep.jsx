// src/components/booking/AccountStep.jsx
export default function AccountStep({
  data,
  onChange,
  onNext,
  inputClass,
  labelClass,
}) {
  return (
    <div className="mx-auto w-full max-w-4xl rounded-xl border border-gray-200 bg-white shadow-xl">
      <div className="rounded-t-xl bg-orange-500 px-6 py-5">
        <h2 className="text-xl font-semibold text-white">Create Account</h2>
        <p className="mt-1 text-sm text-gray-100">
          Set up your guest login credentials.
        </p>
      </div>

      <div className="space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className={labelClass}>
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              id="firstName"
              name="firstName"
              value={data.firstName}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="lastName" className={labelClass}>
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              id="lastName"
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
            <label htmlFor="email" className={labelClass}>
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={data.email}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className={labelClass}>
              Password <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={data.password}
              onChange={onChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 pt-6">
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