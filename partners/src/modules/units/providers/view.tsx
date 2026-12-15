import { cn } from "@/lib/utils";
import { Sidebar } from "../navigation/sidebar";

import { useSidebarStore } from "@/stores/sidebar";
import { useMediaQuery } from "@/hooks/media-query";
import { useLocation } from "@tanstack/react-router";
import authAsideImg from "@/assets/images/auth.jpeg";

type Children = {
  children: React.ReactNode;
};

export const ViewProvider = ({ children }: Children) => {
  const { isOpen } = useSidebarStore();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const sidebarVisible = isDesktop || isOpen;

  return (
    <main className="h-screen relative">
      <Sidebar />

      <div className={cn("p-5", sidebarVisible && "lg:ml-64 2xl:ml-72")}>
        {children}
      </div>
    </main>
  );
};

export const AuthViewProvider = ({ children }: Children) => {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const { pathname } = useLocation();
  const isSignup = pathname.includes("/auth/signup");

  // Desktop layout: split 50/50
  if (isDesktop) {
    if (isSignup) {
      return (
        <div className="flex h-screen overflow-hidden bg-white">
          {/* Left side - Full-bleed image */}
          <div className="w-1/2 h-full relative">
            <img
              src="/image/auth-runners.jpg"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = authAsideImg;
              }}
              alt="Auth background"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right side - Overlapping rounded white panel */}
          <div className="w-1/2 h-full bg-white rounded-l-3xl -ml-6 z-10 p-6 lg:p-10 no-scrollbar overflow-y-auto">
            {children}
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-screen overflow-hidden bg-white">
        {/* Form side */}
        <div className="w-1/2 h-full p-5 no-scrollbar overflow-y-auto flex items-center">
          <div className="w-full">{children}</div>
        </div>

        {/* Image side */}
        <div className="w-1/2 h-full relative p-5">
          <img
            src="/image/auth-runners.jpg"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = authAsideImg;
            }}
            alt="Auth background"
            className="w-full h-full object-cover object-left rounded-3xl"
          />
        </div>
      </div>
    );
  }

  // Mobile layout: full screen with background image behind children
  return <main className="p-5">{children}</main>;
};
