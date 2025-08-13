function Header() {
  return (
    <header
      style={{
        background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
        color: "white",
        padding: "1rem 0",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 2rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            background: "white",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#1e40af",
            fontWeight: "bold",
            fontSize: "1.2rem",
          }}
        >
          U
        </div>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "700", margin: 0 }}>Udyam Registration Portal</h1>
          <p style={{ fontSize: "0.9rem", opacity: 0.9, margin: 0 }}>Ministry of Micro, Small and Medium Enterprises</p>
        </div>
      </div>
    </header>
  )
}

export default Header
