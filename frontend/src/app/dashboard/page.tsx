"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  const [docs, setDocs] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      router.push("/");
      return;
    }

    setUser(JSON.parse(savedUser));
    loadDocs();
  }, []);

  const loadDocs = () => {
    fetch("http://127.0.0.1:8000/api/docs/")
      .then((res) => res.json())
      .then((data) => setDocs(data))
      .catch((err) => console.log(err));
  };

  const uploadPDF = async () => {
    if (!file) {
      alert("Please choose a PDF");
      return;
    }

    setLoading("Uploading PDF...");
    const formData = new FormData();
    formData.append("file", file);

    await fetch("http://127.0.0.1:8000/api/docs/upload", {
      method: "POST",
      body: formData,
    });

    setLoading("");
    alert("PDF uploaded successfully");
    setFile(null);
    loadDocs();
  };

  const previewPDF = (filename: string) => {
    window.open(`http://127.0.0.1:8000/api/docs/preview/${filename}`, "_blank");
  };

  const finalizePDF = async (docId: number) => {
    setLoading("Generating signed PDF...");

    await fetch(`http://127.0.0.1:8000/api/signatures/finalize/${docId}`, {
      method: "POST",
    });

    setLoading("");
    alert("Signed PDF generated successfully");
  };

  const downloadSignedPDF = (filename: string) => {
    window.open(
      `http://127.0.0.1:8000/api/docs/download-signed/signed_${filename}`,
      "_blank"
    );
  };

  const deletePDF = async (docId: number) => {
    const confirmDelete = confirm("Are you sure you want to delete this PDF?");
    if (!confirmDelete) return;

    setLoading("Deleting PDF...");

    await fetch(`http://127.0.0.1:8000/api/docs/${docId}`, {
      method: "DELETE",
    });

    setLoading("");
    alert("PDF deleted successfully");
    loadDocs();
  };

  const logout = () => {
    localStorage.removeItem("user");
    router.push("/");
  };

  const filteredDocs = docs.filter((doc) =>
    doc.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="flex">
        <aside className="hidden md:block w-72 min-h-screen bg-slate-900 border-r border-slate-800 p-6">
          <h2 className="text-2xl font-bold mb-10">
            SignFlow
          </h2>

          <nav className="space-y-4">
            <div className="bg-blue-600 p-3 rounded-xl font-semibold">
              📊 Dashboard
            </div>
            <div className="text-slate-300 p-3 rounded-xl">
              📄 My Documents
            </div>
            <div className="text-slate-300 p-3 rounded-xl">
              ✍️ Signatures
            </div>
            <div className="text-slate-300 p-3 rounded-xl">
              ⚙️ Settings
            </div>
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold">
                Document Signature Dashboard
              </h1>
              <p className="text-slate-400 mt-2">
                Upload, sign, preview and download your documents securely.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-semibold bg-slate-800 px-4 py-2 rounded-xl">
                Welcome, {user?.name}
              </span>

              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl"
              >
                Logout
              </button>
            </div>
          </div>

          {loading && (
            <div className="mb-6 bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-4 py-3 rounded-xl">
              {loading}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <p className="text-slate-400">Total Documents</p>
              <h3 className="text-4xl font-bold mt-2">{docs.length}</h3>
            </div>

            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <p className="text-slate-400">Signed Files</p>
              <h3 className="text-4xl font-bold mt-2">Ready</h3>
            </div>

            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <p className="text-slate-400">System Status</p>
              <h3 className="text-3xl font-bold mt-2 text-green-400">
                Active
              </h3>
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 mb-8">
            <h2 className="text-xl font-bold mb-4">Upload New PDF</h2>

            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="bg-slate-800 border border-slate-700 p-3 rounded-xl flex-1"
              />

              <button
                onClick={uploadPDF}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold"
              >
                Upload PDF
              </button>
            </div>
          </div>

          <div className="mb-6">
            <input
              type="text"
              placeholder="Search documents..."
              className="bg-slate-900 border border-slate-700 p-4 rounded-xl w-full text-white outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-800">
                <tr>
                  <th className="text-left p-4">ID</th>
                  <th className="text-left p-4">File Name</th>
                  <th className="text-left p-4">Uploaded By</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDocs.map((doc: any) => (
                  <tr key={doc.id} className="border-t border-slate-800">
                    <td className="p-4">{doc.id}</td>

                    <td className="p-4">
                      📄 {doc.filename}
                    </td>

                    <td className="p-4">
                      User {doc.uploaded_by}
                    </td>

                    <td className="p-4 flex gap-3 flex-wrap">
                      <button
                        onClick={() => previewPDF(doc.filename)}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl"
                      >
                        Preview
                      </button>

                      <button
                        onClick={() => finalizePDF(doc.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl"
                      >
                        Generate
                      </button>

                      <button
                        onClick={() => downloadSignedPDF(doc.filename)}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl"
                      >
                        Download
                      </button>

                      <button
                        onClick={() => deletePDF(doc.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredDocs.length === 0 && (
              <p className="text-center text-slate-400 p-8">
                No documents found.
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}