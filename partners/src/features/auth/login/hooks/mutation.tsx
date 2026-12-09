import { baseInstance } from "@/lib/axios";
import { useAuthStore } from "@/stores/auth";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  handleUserResponseToError,
  ErrorResponse,
} from "../../../../helpers/error";
import { addSession } from "@/lib/session";

type LoginResponse = {
  eventPartner: {
    name: string;
    logo: string;
    address: string;
    email: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    sortCode: string;
    telephone: string;
    eventsPerYear: number;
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

export function useLoginMutation() {
  const { form, resetForm } = useAuthStore();
  const { navigate } = useRouter();

  return useMutation({
    mutationFn: async () => {
      const loginEmail = form.email.trim();
      const { data } = await baseInstance.post<LoginResponse>(
        "/event-partners/login",
        {
          email: loginEmail,
          password: form.password.trim(),
        },
      );

      return { data, loginEmail };
    },
    onSuccess: ({ data, loginEmail }) => {
      const { token, eventPartner, membership } = data;
      const accountEmail =
        membership?.user?.email || loginEmail || eventPartner.email;
      const accountName = membership?.user?.fullname || eventPartner.name;
      const accountPhoto = membership?.user?.photo || eventPartner.logo;

      addSession(
        {
          sessionToken: token,
          name: accountName,
          email: accountEmail,
          photoUrl: accountPhoto,
        },
        true,
      );

      resetForm();
      toast.success("Login successful");
      navigate({ to: "/app" });
    },
    onError: (error: ErrorResponse) => {
      handleUserResponseToError(error);
    },
  });
}
