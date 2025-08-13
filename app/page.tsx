// This is a Next.js page that showcases the React components from the frontend
// In a real deployment, the React app would run separately from this Next.js app

export default function Page() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Udyam Registration MERN Stack Project</h1>

          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-blue-900 mb-3">Project Overview</h2>
              <p className="text-blue-800">
                This is a complete MERN stack application that replicates the first two steps of the Udyam Registration
                process. The project includes web scraping, dynamic form rendering, real-time validation, and
                comprehensive testing.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-900 mb-3">Frontend (React)</h3>
                <ul className="text-green-800 space-y-2">
                  <li>• Dynamic form rendering</li>
                  <li>• Real-time validation</li>
                  <li>• Responsive design</li>
                  <li>• Context-based state management</li>
                  <li>• Professional UI components</li>
                </ul>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-purple-900 mb-3">Backend (Node.js/Express)</h3>
                <ul className="text-purple-800 space-y-2">
                  <li>• RESTful API endpoints</li>
                  <li>• MongoDB integration</li>
                  <li>• Form validation middleware</li>
                  <li>• Error handling</li>
                  <li>• CORS configuration</li>
                </ul>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-yellow-900 mb-3">Additional Features</h3>
              <div className="grid md:grid-cols-3 gap-4 text-yellow-800">
                <div>
                  <h4 className="font-medium">Web Scraping</h4>
                  <p className="text-sm">Puppeteer-based form extraction</p>
                </div>
                <div>
                  <h4 className="font-medium">Testing Suite</h4>
                  <p className="text-sm">Jest & React Testing Library</p>
                </div>
                <div>
                  <h4 className="font-medium">Deployment</h4>
                  <p className="text-sm">Docker & CI/CD ready</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Project Structure</h3>
              <div className="font-mono text-sm text-gray-700 space-y-1">
                <div>📁 frontend/ - React application with JSX components</div>
                <div>📁 backend/ - Express.js API server</div>
                <div>📁 scripts/ - Database and utility scripts</div>
                <div>📄 docker-compose.yml - Container orchestration</div>
                <div>📄 .github/workflows/ - CI/CD pipeline</div>
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-600 mb-4">
                To run this project, follow the deployment instructions in DEPLOYMENT.md
              </p>
              <div className="flex justify-center space-x-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  React 18
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Node.js
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  MongoDB
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Express.js
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
