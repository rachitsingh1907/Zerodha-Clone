import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import Login from "../../landing_page/login/Login";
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

describe("Login form", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("submits credentials and navigates after a successful login", async () => {
    axios.post.mockResolvedValue({
      data: {
        success: true,
        message: "User logged in successfully",
      },
    });

    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Login />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/email/i), "rachi@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "secret123");
    await userEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        buildApiUrl("/login"),
        {
          email: "rachi@example.com",
          password: "secret123",
        },
        { withCredentials: true }
      );
    });

    expect(
      await screen.findByText("User logged in successfully")
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(AUTH_STORAGE_KEY)).toBe("true");

    await waitFor(() => {
      expect(mockedNavigate).toHaveBeenCalledWith("/");
    }, { timeout: 1500 });
  });

  it("renders an error message when login fails", async () => {
    axios.post.mockRejectedValue({
      response: {
        data: {
          message: "Incorrect email or password",
        },
      },
    });

    render(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Login />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/email/i), "rachi@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "wrongpass");
    await userEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(
      await screen.findByText("Incorrect email or password")
    ).toBeInTheDocument();
    expect(mockedNavigate).not.toHaveBeenCalled();
  });
});
