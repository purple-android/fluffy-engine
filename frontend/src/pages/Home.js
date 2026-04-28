import { useCallback, useEffect, useState } from "react"
import { useAuthContext } from "../hooks/useAuthContext"
import { buildApiUrl } from "../utils/api"

const Home = () => {
  const { user } = useAuthContext()
  const [files, setFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchFiles = useCallback(async () => {
    if (!user?.token) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(buildApiUrl("/files"), {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || "Failed to fetch files")
      }

      setFiles(data)
    } catch (err) {
      setError(err.message || "Unable to fetch files")
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchFiles()
  }, [fetchFiles])

  const handleUpload = async (event) => {
    event.preventDefault()

    if (!selectedFile) {
      setError("Please select a file to upload.")
      return
    }

    if (!user?.token) {
      setError("You must be logged in.")
      return
    }

    setError(null)
    const formData = new FormData()
    formData.append("file", selectedFile)

    try {
      const response = await fetch(buildApiUrl("/files/upload"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${user.token}`
        },
        body: formData
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || "Upload failed")
      }

      setFiles((prevFiles) => [data, ...prevFiles])
      setSelectedFile(null)
      event.target.reset()
    } catch (err) {
      setError(err.message || "Unable to upload file")
    }
  }

  const handleDelete = async (id) => {
    if (!user?.token) return

    try {
      const response = await fetch(buildApiUrl(`/files/${id}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data?.error || "Delete failed")
      }

      setFiles((prevFiles) => prevFiles.filter((file) => file._id !== id))
    } catch (err) {
      setError(err.message || "Unable to delete file")
    }
  }

  return (
    <div className="home">
      <form className="create" onSubmit={handleUpload}>
        <h3>Upload File</h3>
        <input
          type="file"
          onChange={(event) => setSelectedFile(event.target.files[0] || null)}
          required
        />
        <button type="submit">Upload</button>
        {error && <div className="error">{error}</div>}
      </form>

      <div className="files-list">
        <h3>Your Files</h3>
        {isLoading && <p>Loading files...</p>}
        {!isLoading && files.length === 0 && <p>No files uploaded yet.</p>}
        {files.map((file) => (
          <div className="file-item" key={file._id}>
            <div>
              <strong>{file.filename}</strong>
              <p>{Math.ceil((file.size || 0) / 1024)} KB</p>
            </div>
            <div className="file-actions">
              <a href={file.url} target="_blank" rel="noreferrer">
                Open
              </a>
              <button type="button" onClick={() => handleDelete(file._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Home