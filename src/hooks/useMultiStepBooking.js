import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRoomType, getAvailableRooms } from "@/services/roomService";
import {
  createReservationsQuote,
  createReservations,
} from "@/services/reservationService";
import { createUser } from "@/services/userService";
import { createGuests } from "@/services/guestService";
import { loginUser, myAccess } from "@/services/authService";

// Wire in your existing auth service helpers when ready:
// import { loginUser, myAccess } from "@/services/authService";

export function useMultiStepBooking({
  loginUser,
  myAccess,
  setAccess,
} = {}) {
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [employeeFormData, setEmployeeFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    roleId: 0,
  });

  const [personalData, setPersonalData] = useState({
    firstName: sessionStorage.getItem("firstName") || "",
    lastName: sessionStorage.getItem("lastName") || "",
    email: sessionStorage.getItem("email") || "",
    phone: "",
    cnic: "",
    passportNumber: "",
    address: "",
    nationality: sessionStorage.getItem("nationality") || "",
  });

  const [roomData, setRoomData] = useState({
    checkInDate: "",
    checkOutDate: "",
    numberOfAdults: "1",
    numberOfChildren: "0",
  });

  const [roomTypeRecords, setRoomTypeRecords] = useState([]);
  const [selectedRoomType, setSelectedRoomType] = useState("");
  const [isLoadingRoomTypes, setIsLoadingRoomTypes] = useState(false);
  const [price, setPrice] = useState("");

  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isQuoting, setIsQuoting] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [quote, setQuote] = useState(null);

  const roomTypeOptions = useMemo(
    () =>
      roomTypeRecords.map((item) => ({
        roomTypeId: item.roomTypeId,
        typeName: item.typeName,
        capacity: item.capacity,
        pricePerNight: item.pricePerNight ?? null,
        roomId:
          item.roomId ??
          item.sampleRoomId ??
          item.defaultRoomId ??
          null,
      })),
    [roomTypeRecords]
  );

  const roomTypesDetails = useMemo(
    () => roomTypeOptions.map((r) => r.typeName),
    [roomTypeOptions]
  );

  const selectedRoomOption = useMemo(
    () => roomTypeOptions.find((r) => r.typeName === selectedRoomType) || null,
    [roomTypeOptions, selectedRoomType]
  );

  useEffect(() => {
    const matched = roomTypeOptions.find((r) => r.typeName === selectedRoomType);
    if (matched?.pricePerNight != null) {
      setPrice(`$${matched.pricePerNight}`);
      return;
    }
    const fallbackPrices = {
      Single: "$38",
      Double: "$56",
      Executive: "$99",
    };
    setPrice(fallbackPrices[selectedRoomType] || "");
  }, [selectedRoomType, roomTypeOptions]);

  useEffect(() => {
    let active = true;
    (async () => {
      setIsLoadingRoomTypes(true);
      try {
        const response = await getRoomType();
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];
        if (active) {
          setRoomTypeRecords(
            list.filter((item) => item.isActive !== false && item.typeName)
          );
        }
      } catch (error) {
        console.error("Failed to fetch room types:", error);
        if (active) setRoomTypeRecords([]);
      } finally {
        if (active) setIsLoadingRoomTypes(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const maxAdults = useMemo(() => {
    if (["Single", "Double", "Executive"].includes(selectedRoomType)) return 2;
    return 1;
  }, [selectedRoomType]);

  const maxChildren = useMemo(() => {
    if (selectedRoomType === "Single") return 1;
    if (selectedRoomType === "Double") return 3;
    if (selectedRoomType === "Executive") return 5;
    return 0;
  }, [selectedRoomType]);

  const resetAvailabilityFlow = () => {
    setAvailableRooms([]);
    setSelectedRoomIds([]);
    setAvailabilityError("");
    setQuote(null);
  };

  const handleRoomTypeChange = (nextValue) => {
    if (errorMsg) setErrorMsg("");
    setSelectedRoomType(nextValue);
    setRoomData((prev) => ({ ...prev, checkInDate: "", checkOutDate: "" }));
    resetAvailabilityFlow();
  };

  const handleDatesChange = ({ checkInDate, checkOutDate }) => {
    if (errorMsg) setErrorMsg("");
    setRoomData((prev) => ({ ...prev, checkInDate, checkOutDate }));
    resetAvailabilityFlow();
  };

  const handleNumberChange = (field) => (details) => {
    const nextVal =
      typeof details === "object" && details !== null ? details.value : details;
    if (errorMsg) setErrorMsg("");
    setRoomData((prev) => ({ ...prev, [field]: nextVal ?? "" }));
    setQuote(null);
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    if (errorMsg) setErrorMsg("");

    if (activeStep === 1) {
      setEmployeeFormData((prev) => ({ ...prev, [name]: value }));
      if (["firstName", "lastName", "email"].includes(name)) {
        sessionStorage.setItem(name, value);
      }
    } else if (activeStep === 2) {
      setPersonalData((prev) => ({ ...prev, [name]: value }));
      if (name === "nationality") {
        sessionStorage.setItem(name, value);
      }
    } else if (activeStep === 3) {
      setRoomData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const toggleRoomSelection = (roomId, checked) => {
    setQuote(null);
    setSelectedRoomIds((prev) =>
      checked ? [...prev, roomId] : prev.filter((id) => id !== roomId)
    );
  };

  const validateStep = (stepToCheck = activeStep) => {
    if (stepToCheck === 1) {
      if (!employeeFormData.firstName.trim()) {
        setErrorMsg("First name is required");
        return false;
      }
      if (!employeeFormData.lastName.trim()) {
        setErrorMsg("Last name is required");
        return false;
      }
      if (!employeeFormData.email.trim()) {
        setErrorMsg("Email is required");
        return false;
      }
    }

    if (stepToCheck === 2) {
      const required = [
        ["firstName", "First name is required"],
        ["lastName", "Last name is required"],
        ["email", "Email is required"],
        ["cnic", "CNIC is required"],
        ["phone", "Phone is required"],
        ["address", "Address is required"],
        ["nationality", "Nationality is required"],
      ];
      for (const [field, msg] of required) {
        if (!personalData[field]?.trim()) {
          setErrorMsg(msg);
          return false;
        }
      }
    }

    if (stepToCheck === 3) {
      if (!selectedRoomType) {
        setErrorMsg("Please select a room type");
        return false;
      }
      if (!roomData.checkInDate?.trim()) {
        setErrorMsg("Check-In Date is required");
        return false;
      }
      if (!roomData.checkOutDate?.trim()) {
        setErrorMsg("Check-Out Date is required");
        return false;
      }
      if (roomData.checkOutDate <= roomData.checkInDate) {
        setErrorMsg("Check-Out Date must be after Check-In Date");
        return false;
      }
      if (!String(roomData.numberOfAdults ?? "").trim()) {
        setErrorMsg("Enter valid adult count");
        return false;
      }
      if (!String(roomData.numberOfChildren ?? "").trim()) {
        setErrorMsg("Enter valid children count");
        return false;
      }
      if (Number(roomData.numberOfChildren) > maxChildren) {
        setErrorMsg(
          `${selectedRoomType || "Selected room"} allows up to ${maxChildren} children`
        );
        return false;
      }
    }

    setErrorMsg("");
    return true;
  };

  const goToStep = (stepNumber) => {
    if (stepNumber > activeStep && !validateStep(activeStep)) return;
    setErrorMsg("");
    setActiveStep(stepNumber);
  };

  const checkRoomAvailability = async () => {
    if (!validateStep(3)) return;
    if (!selectedRoomOption?.roomTypeId) {
      setAvailabilityError("Selected room type is missing a roomTypeId.");
      return;
    }

    try {
      setIsCheckingAvailability(true);
      resetAvailabilityFlow();

      const response = await getAvailableRooms({
        checkInDate: roomData.checkInDate,
        checkOutDate: roomData.checkOutDate,
        roomTypeId: selectedRoomOption.roomTypeId,
        minCapacity:
          Number(roomData.numberOfAdults) + Number(roomData.numberOfChildren),
      });

      const list = Array.isArray(response?.data) ? response.data : [];
      const bookableRooms = list.filter((room) => room.roomStatusId === 1);
      setAvailableRooms(bookableRooms);

      if (bookableRooms.length === 0) {
        setAvailabilityError("No available rooms found for these dates.");
      }
    } catch (error) {
      setAvailabilityError(
        error?.response?.data?.message || "Unable to check room availability."
      );
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleGetQuote = async () => {
    if (selectedRoomIds.length === 0) {
      setErrorMsg("Please select at least one room.");
      return;
    }

    try {
      setIsQuoting(true);
      setErrorMsg("");

      const response = await createReservationsQuote({
        checkInDate: roomData.checkInDate,
        checkOutDate: roomData.checkOutDate,
        roomIds: selectedRoomIds,
        numberOfAdults: Number(roomData.numberOfAdults),
        numberOfChildren: Number(roomData.numberOfChildren),
      });

      setQuote(response.data);

      if (!response.data?.isAvailable) {
        setErrorMsg(
          response.data?.message || "Selected rooms are not available."
        );
      }
    } catch (error) {
      setQuote(null);
      setErrorMsg(
        error?.response?.data?.message || "Unable to calculate reservation quote."
      );
    } finally {
      setIsQuoting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;
    if (selectedRoomIds.length === 0) {
      setErrorMsg("Please select at least one room.");
      return;
    }
    if (!quote?.isAvailable) {
      setErrorMsg("Please get a valid availability quote before submitting.");
      return;
    }

    try {
      setLoading(true);
      setErrorMsg("");

      await createUser({
        firstName: employeeFormData.firstName,
        lastName: employeeFormData.lastName,
        email: employeeFormData.email,
        password: employeeFormData.password,
        roleId: 6,
        accountType: "Guest",
      });

      const loginResponse = await loginUser({
        email: employeeFormData.email,
        password: employeeFormData.password,
      });
      const authData = loginResponse.data;
      localStorage.setItem("token", authData.token);

      const accessResponse = await myAccess();
      if (setAccess) {
        setAccess(accessResponse.data);
      }

      if (myAccess && setAccess) {
        const accessResponse = await myAccess("Auth/my-access");
        setAccess(accessResponse.data);
      }

      const guestResponse = await createGuests({
        userId: authData.userId,
        firstName: sessionStorage.getItem("firstName"),
        lastName: sessionStorage.getItem("lastName"),
        email: sessionStorage.getItem("email"),
        phone: personalData.phone,
        cnic: personalData.cnic,
        passportNumber: personalData.passportNumber || null,
        address: personalData.address,
        nationality: personalData.nationality,
      });

      const guestId = guestResponse.data.guestId;

      await createReservations({
        guestId,
        reservationStatusId: 2,
        checkInDate: roomData.checkInDate,
        checkOutDate: roomData.checkOutDate,
        numberOfAdults: Number(roomData.numberOfAdults),
        numberOfChildren: Number(roomData.numberOfChildren),
        specialRequests: null,
        roomIds: selectedRoomIds,
      });

      navigate("/guest/dashboard");
    } catch (error) {
      console.error("Booking failed:", error);
      setErrorMsg(
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        "Failed to complete registration and booking."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    activeStep,
    loading,
    errorMsg,
    employeeFormData,
    personalData,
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
    goToStep,
    handleFieldChange,
    handleRoomTypeChange,
    handleDatesChange,
    handleNumberChange,
    toggleRoomSelection,
    checkRoomAvailability,
    handleGetQuote,
    handleSubmit,
    onCancel: () => navigate("/"),
  };
}