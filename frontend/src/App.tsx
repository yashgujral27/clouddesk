import { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {

    const [message, setMessage] = useState(
        "Connecting to backend..."
    );

    useEffect(() => {

        const checkBackend = async () => {
            try {
                const response = await fetch(
                    "/api/health"
                );

                if (!response.ok) {
                    throw new Error("Backend request failed");
                }

                const data = await response.json();

                setMessage(data.message);

            } catch (error) {
                console.error(error);
                setMessage("Backend connection failed");
            }
        };

        checkBackend();

    }, []);

    return (
        <div className="container py-5">

            <h1 className="fw-bold">
                CloudDesk
            </h1>

            <p className="text-muted">
                Customer Support Management Platform
            </p>

            <div
                className="alert alert-primary mt-4"
                role="status"
            >
                {message}
            </div>

        </div>
    );
}

export default App;
