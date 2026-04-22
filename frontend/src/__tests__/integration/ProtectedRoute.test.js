import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppRoutes from "../../AppRoutes";
import { AUTH_STORAGE_KEY } from "../../landing_page/auth/authStorage";

jest.mock("../../landing_page/Navbar", () => () => <div>Navbar</div>);
jest.mock("../../landing_page/Footer", () => () => <div>Footer</div>);
jest.mock("../../landing_page/home/HomePage", () => () => <div>Home Page</div>);
jest.mock("../../landing_page/signup/Signup", () => () => <div>Signup Page</div>);
jest.mock("../../landing_page/login/Login", () => () => <div>Login Page</div>);
jest.mock("../../landing_page/about/AboutPage", () => () => <div>About Page</div>);
jest.mock("../../landing_page/products/ProductsPage", () => () => <div>Products Page</div>);
jest.mock("../../landing_page/pricing/PricingPage", () => () => <div>Pricing Page</div>);
jest.mock("../../landing_page/support/SupportPage", () => () => <div>Support Page</div>);
jest.mock("../../landing_page/NotFound", () => () => <div>Not Found</div>);

describe("Protected routes", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("redirects unauthenticated users to the login page", () => {
    render(
      <MemoryRouter
        initialEntries={["/portfolio"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(
      screen.queryByText("Portfolio Dashboard")
    ).not.toBeInTheDocument();
  });

  it("renders the protected page for authenticated users", () => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, "true");

    render(
      <MemoryRouter
        initialEntries={["/portfolio"]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Portfolio Dashboard")).toBeInTheDocument();
    expect(
      screen.getByText("Protected trading overview for authenticated users.")
    ).toBeInTheDocument();
  });
});
