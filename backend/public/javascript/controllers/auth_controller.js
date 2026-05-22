// controllers/auth_controller.js
import { CRUDController } from "./base/crud_controller.js";
import { FormComponent } from "../core/formComponent.js";
import { Toast } from "../core/toast.js";
import { Loading } from "../core/loading.js";


export default class AuthController extends CRUDController {

    static targets = [ 
        "form", 
        "token", 
        "identifier", 
        "password", 
        "newPassword", 
        "confirmPassword",
        "passwordField",
        "togglePassword"
    ];

    connect() {
        this.entityName = "Auth";
    }

    // ================= LOGIN =================
    login() {
        this.baseUrl = "/api/auth/login";
        if (!this.hasFormTarget) return;

        this.form = new FormComponent({
            form: this.formTarget,
            fields: {
                identifier: this.identifierTarget,
                password: this.passwordTarget
            },
            onSubmit: async (payload) => {
                try {

                    Loading.show(this.formTarget, "spinner");

                    await this.create(payload);

                    setTimeout(() => {
                        window.location.href = "/";
                    }, 1200);

                } catch (err) {

                    console.error(err);

                } finally {

                    Loading.hide(this.formTarget);
                }
            }
        });
    }

    // ================= FORGOT PASSWORD =================
    forgot() {
        this.baseUrl = "/api/auth/forgot-password";
        if (!this.hasFormTarget) return;

        this.form = new FormComponent({
            form: this.formTarget,
            fields: {
                identifier: this.identifierTarget
            },
            onSubmit: async (payload) => {
                try {
                    Loading.show(this.formTarget, "spinner");

                    await this.create(payload);

                    setTimeout(() => {
                        window.location.href = "/auth/login";
                    }, 1200);

                } catch (err) {
                    // Toast already handled in CRUD
                } finally {
                    Loading.hide(this.formTarget);
                }
            }
        });
    }


    // ================= RESET PASSWORD =================
    reset() {
        if (!this.hasFormTarget) return;
        const token = this.tokenTarget.value;
        this.baseUrl = `/api/auth/reset-password?token=${token}&_method=PATCH`;

        this.form = new FormComponent({
            form: this.formTarget,
            fields: {
                password: this.newPasswordTarget,
                confirmPassword: this.confirmPasswordTarget
            },
            onSubmit: async (payload) => {
                // ✅ Check INSIDE onSubmit, not outside
                if (payload.password !== payload.confirmPassword) {
                    Toast.show({ message: "Passwords do not match." });
                    return;
                }

                try {
                    Loading.show(this.formTarget, "spinner");

                    await this.create(payload);

                    setTimeout(() => {
                        window.location.href = "/auth/login";
                    }, 1200);

                } catch (err) {
                    // Toast already handled in CRUD
                } finally {
                    Loading.hide(this.formTarget);
                }
            }
        });
    }

    // ================= LOGOUT =================
    logout(event) {
        event.preventDefault();
        console.log("logout triggered"); // ✅ debug

        if(!confirm("Are you sure you want to log out?")) return;

        fetch("/api/auth/logout?_method=DELETE", {
            method: "POST",
            credentials: "include"
        })
            .then(async res => {
                const result = await res.json();
                if (!res.ok) throw new Error(result.message);
                // Toast.show({ message: "Logged out successfully" });
                setTimeout(() => window.location.href = "/", 800);
            })
            .catch(err => {
                console.error(err); // ✅ log actual error
                // Toast.show({ message: err.message });
            });
    }

    // ================= TOGGLE PASSWORD =================
    // ================= TOGGLE PASSWORD =================
    togglePasswordVisibility(event) {
        event.preventDefault();

        const button = event.currentTarget; // ✅ the exact button clicked

        // ✅ Walk up to the wrapper div, then find the input inside it
        const wrapper = button.closest(".position-relative");
        const input = wrapper.querySelector("input[type='password'], input[type='text']");

        if (!input) return;

        if (input.type === "password") {
            input.type = "text";
            button.innerHTML = '<i class="bi bi-eye-slash"></i>';
        } else {
            input.type = "password";
            button.innerHTML = '<i class="bi bi-eye"></i>';
        }
    }
}