import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import Signup from "../../landing_page/signup/Signup";
import { AUTH_STORAGE_KEY } from "../../landing_page/auth/authStorage";
import { buildApiUrl } from "../../config/api";

const mockedNavigate = jest.fn();

jest.mock("axios");

jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");

  return {
    ...actual,
    useNavigate: () => mockedNavigate,
  };
});

describe("Signup form", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("shows client-side validation for weak passwords", async () => {
    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Signup />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/full name/i), "Rachi");
    await userEvent.type(screen.getByLabelText(/^email$/i), "rachi@example.com");
    await userEvent.type(screen.getByLabelText(/phone number/i), "9999999999");
    await userEvent.type(screen.getByLabelText(/password/i), "123");
    await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(
      await screen.findByText("Password must be at least 6 characters long")
    ).toBeInTheDocument();
    expect(axios.post).not.toHaveBeenCalled();
  });

  it("submits the form and navigates after a successful signup", async () => {
    axios.post.mockResolvedValue({
      data: {
        success: true,
        message: "User registered successfully",
      },
    });

    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Signup />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/full name/i), "Rachi");
    await userEvent.type(screen.getByLabelText(/^email$/i), "rachi@example.com");
    await userEvent.type(screen.getByLabelText(/phone number/i), "9999999999");
    await userEvent.type(screen.getByLabelText(/password/i), "secret123");
    await userEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        buildApiUrl("/signup"),
        {
          name: "Rachi",
          email: "rachi@example.com",
          phone: "9999999999",
          password: "secret123",
        },
        { withCredentials: true }
      );
    });

    expect(
      await screen.findByText("User registered successfully")
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe("true");

    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/");
    }, { timeout: 1500 });
  });
});
