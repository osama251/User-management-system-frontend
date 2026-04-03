import { useState } from "react";

type Human = {
    id?: number;
    name: string;
};

const API_BASE =
    "https://person-api.kindbush-2797cb8e.spaincentral.azurecontainerapps.io";

export default function App() {
    const [humans, setHumans] = useState<Human[]>([]);
    const [nameToFind, setNameToFind] = useState("");
    const [nameToCreate, setNameToCreate] = useState("");
    const [singleHuman, setSingleHuman] = useState<Human | null>(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const clearMessage = () => setMessage("");

    const handleFindAll = async () => {
        try {
            setLoading(true);
            clearMessage();
            setSingleHuman(null);

            const response = await fetch(`${API_BASE}/humans/findAll`);
            if (!response.ok) {
                throw new Error("Failed to fetch all humans");
            }

            const data: Human[] = await response.json();
            setHumans(data);
            setMessage(`Fetched ${data.length} human(s).`);
        } catch (error) {
            setMessage(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleFindByName = async () => {
        if (!nameToFind.trim()) {
            setMessage("Please enter a name to search for.");
            return;
        }

        try {
            setLoading(true);
            clearMessage();
            setHumans([]);

            const response = await fetch(
                `${API_BASE}/humans/by-name?name=${encodeURIComponent(nameToFind)}`
            );

            if (!response.ok) {
                throw new Error("Could not find a human with that name");
            }

            const data: Human = await response.json();
            setSingleHuman(data);
            setMessage("Human found.");
        } catch (error) {
            setSingleHuman(null);
            setMessage(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!nameToCreate.trim()) {
            setMessage("Please enter a name to create.");
            return;
        }

        try {
            setLoading(true);
            clearMessage();

            const response = await fetch(`${API_BASE}/humans/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name: nameToCreate }),
            });

            if (!response.ok) {
                throw new Error("Failed to create human");
            }

            const data: Human = await response.json();
            setSingleHuman(data);
            setMessage(`Created human: ${data.name}`);
            setNameToCreate("");

            // Optional: refresh the full list after create
            // await handleFindAll();
        } catch (error) {
            setMessage(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <div className="card">
                <h1>Human API Frontend</h1>
                <p className="subtitle">React + TypeScript + your Azure API</p>

                <section className="section">
                    <h2>Find all humans</h2>
                    <button onClick={handleFindAll} disabled={loading}>
                        {loading ? "Loading..." : "Find all"}
                    </button>
                </section>

                <section className="section">
                    <h2>Find by name</h2>
                    <div className="row">
                        <input
                            type="text"
                            placeholder="Enter name"
                            value={nameToFind}
                            onChange={(e) => setNameToFind(e.target.value)}
                        />
                        <button onClick={handleFindByName} disabled={loading}>
                            Find by name
                        </button>
                    </div>
                </section>

                <section className="section">
                    <h2>Create human</h2>
                    <div className="row">
                        <input
                            type="text"
                            placeholder="Enter new name"
                            value={nameToCreate}
                            onChange={(e) => setNameToCreate(e.target.value)}
                        />
                        <button onClick={handleCreate} disabled={loading}>
                            Create
                        </button>
                    </div>
                </section>

                {message && <p className="message">{message}</p>}

                {singleHuman && (
                    <section className="section resultBox">
                        <h2>Single human result</h2>
                        <pre>{JSON.stringify(singleHuman, null, 2)}</pre>
                    </section>
                )}

                <section className="section resultBox">
                    <h2>All humans</h2>
                    {humans.length === 0 ? (
                        <p>No humans loaded yet.</p>
                    ) : (
                        <ul>
                            {humans.map((human, index) => (
                                <li key={human.id ?? index}>
                                    {human.id !== undefined ? `#${human.id} - ` : ""}
                                    {human.name}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}