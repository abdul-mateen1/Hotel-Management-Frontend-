import React from "react";
import {
    LayoutDashboard,
    User,
    Settings,
    LogOut,
    ChevronRight,
    BedDouble,
    CalendarDays,
    Users,
    ShieldCheck,
    KeyRound,
    Lock,
    ClipboardList,
    ChartNoAxesCombined
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const getIconComponent = (iconName) => {
    const icons = {
        dashboard: LayoutDashboard,
        profile: User,
        settings: Settings,
        rooms: BedDouble,
        reservations: CalendarDays,
        users: Users,
        roles: ShieldCheck,
        permissions: KeyRound,
        "role-permissions": Lock,
        rolepermissions: Lock,
        reports: ChartNoAxesCombined,
        bookings: ClipboardList
    };

    const Icon = icons[iconName?.toLowerCase()] || ChevronRight;

    return <Icon className="w-5 h-5" />;
};

const ACCESS_PERMISSION_KEYS = new Set([
    "ROLES_MANAGEMENT",
    "PERMISSIONS_MANAGEMENT",
    "ROLE_PERMISSIONS_MANAGEMENT"
]);

const isAccessPermissionItem = (item) => {
    const key = item.menuKey?.toUpperCase() || "";
    const path = item.path?.toLowerCase() || "";
    const icon = item.icon?.toLowerCase() || "";

    return (
        ACCESS_PERMISSION_KEYS.has(key) ||
        key.includes("PERMISSION") ||
        key.includes("ROLE") ||
        path.includes("/roles") ||
        path.includes("/permissions") ||
        icon === "roles" ||
        icon === "permissions" ||
        icon === "role-permissions" ||
        icon === "rolepermissions"
    );
};

export function AppSidebar() {
    const { user, menus = [], logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/staff/login");
    };

    const validMenus = menus.filter((item) => item.path);
    const generalMenus = validMenus.filter((item) => !isAccessPermissionItem(item));
    const accessMenus = validMenus.filter((item) => isAccessPermissionItem(item));

    const renderNavLink = (item) => {
        const isDashboard =
            item.icon?.toLowerCase() === "dashboard" ||
            item.menuName?.toLowerCase() === "dashboard";

        return (
            <NavLink
                key={item.menuKey || item.path}
                to={item.path}
                end={isDashboard}
                className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                            ? "bg-orange-500 text-white"
                            : "text-neutral-300 hover:bg-orange-500 hover:text-white"
                    }`
                }
            >
                {({ isActive }) => (
                    <>
                        <span className={isActive ? "text-white" : "text-neutral-400"}>
                            {getIconComponent(item.icon)}
                        </span>
                        <span>{item.menuName}</span>
                    </>
                )}
            </NavLink>
        );
    };

    return (
        <aside className="w-60 h-screen bg-[#1c1c1c] text-neutral-200 flex flex-col justify-between p-3 border-r border-[#2c2c2c] select-none overflow-y-auto">
            {/* Top Navigation Links */}
            <div className="space-y-1.5 mt-2">
                {generalMenus.map(renderNavLink)}

                {accessMenus.length > 0 && (
                    <div className="pt-3 mt-3 border-t border-[#2c2c2c] space-y-1.5">
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Access Permission
                        </p>
                        {accessMenus.map(renderNavLink)}
                    </div>
                )}
            </div>

            {/* Bottom Profile Card and Logout */}
            <div className="mb-2 space-y-2">
                {/* User Profile */}
                <div className="border border-[#333333] rounded-xl p-2.5 bg-[#181818] flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white font-semibold">
                        {user?.roleName?.charAt(0) || "U"}
                    </div>

                    <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-medium text-white truncate">
                            {user?.roleName || "User"}
                        </span>

                        <span className="text-xs text-neutral-400 truncate">
                            User ID: {user?.userId || "-"}
                        </span>
                    </div>
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-300 hover:bg-red-500 hover:text-white transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default AppSidebar;
