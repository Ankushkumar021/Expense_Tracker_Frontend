const API_URL = process.env.NEXT_PUBLIC_API_URL;

class ApiClient {
    getToken() {
        if (typeof window === "undefined") return null;
        return localStorage.getItem("token");
    }

    async parseResponseBody(response) {
        if (response.status === 204) return null;

        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
            try {
                return await response.json();
            } catch {
                return null;
            }
        }

        const text = await response.text();
        return text ? { message: text } : null;
    }

    async request(endpoint, options = {}) {
        if (!API_URL) {
            throw new Error("NEXT_PUBLIC_API_URL is not configured");
        }

        const token = this.getToken();
        const headers = {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (response.status === 401) {
            if (typeof window !== "undefined") {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/login";
            }
            throw new Error("Session expired. Please login again.");
        }

        const data = await this.parseResponseBody(response);
        if (!response.ok) {
            throw new Error(data?.message || `Request failed with status ${response.status}`);
        }
        return data;
    }

    get(endpoint) {
        return this.request(endpoint);
    }

    post(endpoint, body) {
        return this.request(endpoint, {
            method: "POST",
            body: JSON.stringify(body),
        });
    }

    put(endpoint, body) {
        return this.request(endpoint, {
            method: "PUT",
            body: JSON.stringify(body),
        });
    }

    delete(endpoint) {
        return this.request(endpoint, { method: "DELETE" });
    }
}

export const api = new ApiClient();
