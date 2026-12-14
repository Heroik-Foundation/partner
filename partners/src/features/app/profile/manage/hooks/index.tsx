import { baseInstance } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

import { addSession } from "@/lib/session";
import { ErrorResponse, handleUserResponseToError } from "@/helpers/error";

type AddSessionResponse = {
  eventPartner: {
    name: string;
    email: string;
    logo: string;
  };
  token: string;
  membership?: {
    role?: string;
    user?: {
      fullname?: string;
      email?: string;
      photo?: string;
    };
  };
};

export function useAddSessionMutation() {
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await baseInstance.post<AddSessionResponse>(
        "/event-partners/login",
        credentials,
      );

      return { data, loginEmail: credentials.email };
    },
    onSuccess: ({ data, loginEmail }) => {
      const { token, eventPartner, membership } = data;
      const accountEmail =
        membership?.user?.email || loginEmail || eventPartner.email;
      const accountName = membership?.user?.fullname || eventPartner.name;
      const accountPhoto = membership?.user?.photo || eventPartner.logo;

      addSession({
        sessionToken: token,
        name: accountName,
        email: accountEmail,
        photoUrl: accountPhoto,
      });
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
    },
  });
}
