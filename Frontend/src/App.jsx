import { useState, useEffect } from 'react'
import axios from "axios";

import Sidebar from './components/Sidebar'
import PageHeader from './components/PageHeader'
import DashboardStats from './components/DashboardStats'
import RecentAnalyses from './components/RecentAnalyses'
import HowItWorks from './components/HowItWorks'

import NewAnalysisPage from './components/NewAnalysisPage'
import AnalysisResultPage from './components/AnalysisResultPage'
import SourcesPage from './components/SourcesPage'
import MyAnalysesPage from './components/MyAnalysesPage'
import SavedIdeasPage from './components/SavedIdeasPage'
import CommandBarModal from './components/CommandBarModal'
import Login from "./pages/login"
import SignUp from "./pages/signup"

import { initialAnalyses } from './data'
import { mockAnalysisResult } from './analysisData'

import {
  DEFAULT_NEW_ANALYSIS_ICON,
  DEFAULT_NEW_ANALYSIS_ICON_BG,
} from './components/analysisIcons'


function truncate(text, max = 60) {
  const trimmed = text.trim()

  return trimmed.length > max
    ? `${trimmed.slice(0, max - 1)}…`
    : trimmed
}


function formatToday() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}


export default function App() {
  const [page, setPage] = useState('dashboard')
  const [analyses, setAnalyses] = useState(() => {
    try {
      const stored = localStorage.getItem('innogap_analyses')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (_) { }
    return initialAnalyses
  })
  const [savedIdeas, setSavedIdeas] = useState(() => {
    try {
      const stored = localStorage.getItem('innogap_saved_ideas')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (_) { }
    return []
  })

  useEffect(() => {
    try {
      localStorage.setItem('innogap_analyses', JSON.stringify(analyses))
    } catch (_) { }
  }, [analyses])

  useEffect(() => {
    try {
      localStorage.setItem('innogap_saved_ideas', JSON.stringify(savedIdeas))
    } catch (_) { }
  }, [savedIdeas])
  const [activeResult, setActiveResult] = useState(mockAnalysisResult)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false)
  const [pivotData, setPivotData] = useState(null)
  const [loginuser, setLoginUser] = useState(null);
  const [signinUser, setSignInUser] = useState(null);


  // -----------------------------------
  // Open analysis result
  // -----------------------------------
  const openResult = (result) => {
    setActiveResult(result)
    setPage('analysis-result')
  }


  // -----------------------------------
  // Select an existing analysis
  // -----------------------------------
  const handleSelectAnalysis = async (item) => {
    try {
      // If result is already available,
      // open it directly.
      if (item.resultData) {
        openResult(item.resultData)
        return
      }

      const problemStatement =
        item.problemStatement ?? item.title

      const mySolution =
        item.mySolution ?? ''

      const response = await fetch(
        'http://localhost:5000/api/analysis',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ProblemStatement: problemStatement,
            MySolution: mySolution,
          }),
        }
      )

      if (!response.ok) {
        throw new Error(
          `Analysis request failed with status ${response.status}`
        )
      }

      const result = await response.json()

      setAnalyses((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, resultData: result } : a))
      )

      openResult(result)

    } catch (error) {
      console.error(
        'Unable to open analysis:',
        error
      )
    }
  }


  // -----------------------------------
  // Select saved idea
  // -----------------------------------
  const handleSelectSavedIdea = (item) => {
    openResult(
      item.resultData ?? mockAnalysisResult
    )
  }


  // -----------------------------------
  // Submit new analysis
  // -----------------------------------
  const handleSubmitAnalysis = async ({
    problem,
    solution,
  }) => {
    setIsAnalyzing(true)
    setAnalysisError(null)
    try {
      const response = await fetch(
        'http://localhost:5000/api/analysis',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ProblemStatement: problem,
            MySolution: solution,
          }),
        }
      )

      if (!response.ok) {
        let errMessage = `Analysis request failed with status ${response.status}`
        try {
          const errData = await response.json()
          if (errData.message) {
            errMessage = errData.message
          } else if (errData.detail) {
            errMessage = typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail)
          } else if (errData.error) {
            errMessage = typeof errData.error === 'string' ? errData.error : JSON.stringify(errData.error)
          }
        } catch (_) { }
        throw new Error(errMessage)
      }

      const result = await response.json()
      const enrichedResult = {
        ...result,
        problemStatement: result.problemStatement || problem,
        mySolution: result.mySolution || solution,
      }

      const newEntry = {
        id: `local-${Date.now()}`,

        title: truncate(result.title || problem),

        icon: DEFAULT_NEW_ANALYSIS_ICON,

        iconBg:
          DEFAULT_NEW_ANALYSIS_ICON_BG,

        result:
          result.overallResult?.toUpperCase() ||
          '',

        date: formatToday(),

        resultData: enrichedResult,

        problemStatement: problem,

        mySolution: solution,
      }

      // Put newest analysis at top
      setAnalyses((prev) => [
        newEntry,
        ...prev,
      ])

      // Open result
      openResult(enrichedResult)

    } catch (error) {
      console.error(
        'Unable to submit analysis:',
        error
      )
      setAnalysisError(
        error.message ||
        'Analysis could not be completed. Please ensure backend services are running.'
      )
    } finally {
      setIsAnalyzing(false)
    }
  }


  // -----------------------------------
  // Save current report
  // -----------------------------------
  const handleSaveReport = () => {
    const alreadySaved =
      savedIdeas.some(
        (item) =>
          item.title === activeResult.title
      )

    if (alreadySaved) {
      return
    }

    const newSavedIdea = {
      id: `saved-${Date.now()}`,

      title: activeResult.title,

      icon: 'bookmark',

      iconBg:
        'bg-[var(--success-bg)] text-[var(--success-text)]',

      result:
        activeResult.overallResult?.toUpperCase() ||
        '',

      date: formatToday(),

      resultData: activeResult,
    }

    setSavedIdeas((prev) => [
      newSavedIdea,
      ...prev,
    ])
  }


  // -----------------------------------
  // Check whether current report is saved
  // -----------------------------------
  const isActiveResultSaved =
    savedIdeas.some(
      (item) =>
        item.title === activeResult.title
    )


  // -----------------------------------
  // Sidebar active state
  // -----------------------------------
  const sidebarActive =
    page === 'analysis-result' ||
      page === 'sources'
      ? 'new-analysis'
      : page


  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--bg)] text-[var(--ink)] print:h-auto print:overflow-visible">

      {/* =========================================
          TOP NAVIGATION SHELL
      ========================================== */}
      <Sidebar
        active={sidebarActive}
        onNavigate={setPage}
        onOpenCommandBar={() => setIsCommandBarOpen(true)}
      />


      {/* =========================================
          SCROLLABLE MAIN AREA
      ========================================== */}
      <main className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[var(--bg)] print:overflow-visible print:bg-white">
        <div
          className="
            mx-auto
            w-full
            max-w-[1240px]
            px-4
            pb-12
            pt-3
            sm:px-6
            lg:px-8
          "
        >

          {/* =====================================
              DASHBOARD
          ====================================== */}
          {page === 'dashboard' && (
            <div className="space-y-6">
              <PageHeader
                analyses={analyses}
                savedIdeas={savedIdeas}
                onStartAnalysis={() =>
                  setPage('new-analysis')
                }
                onOpenCommandBar={() =>
                  setIsCommandBarOpen(true)
                }
              />

              <div
                className="
                  grid
                  grid-cols-1
                  gap-6
                  xl:grid-cols-[minmax(0,1fr)_350px]
                  xl:grid-rows-[auto_auto]
                "
              >
                <div className="space-y-6 min-w-0 xl:col-start-1 xl:row-span-2 xl:grid xl:grid-rows-[subgrid] xl:gap-6 xl:space-y-0">
                  <DashboardStats analyses={analyses} savedIdeas={savedIdeas} />

                  <RecentAnalyses
                    analyses={analyses}
                    onSelect={handleSelectAnalysis}
                    onViewAll={() =>
                      setPage('my-analyses')
                    }
                  />
                </div>

                <HowItWorks
                  analysesCount={analyses.length}
                  onStartAnalysis={() =>
                    setPage('new-analysis')
                  }
                />
              </div>
            </div>
          )}


          {/* =====================================
              NEW ANALYSIS
          ====================================== */}
          {page === 'new-analysis' && (
            <NewAnalysisPage
              onSubmit={handleSubmitAnalysis}
              isAnalyzing={isAnalyzing}
              error={analysisError}
              onClearError={() => setAnalysisError(null)}
              initialProblem={pivotData?.problem || ''}
              initialSolution={pivotData?.solution || ''}
            />
          )}


          {/* =====================================
              MY ANALYSES
          ====================================== */}
          {page === 'my-analyses' && (
            <MyAnalysesPage
              analyses={analyses}
              onSelect={handleSelectAnalysis}
            />
          )}


          {/* =====================================
              SAVED IDEAS
          ====================================== */}
          {page === 'saved-ideas' && (
            <SavedIdeasPage
              savedIdeas={savedIdeas}
              onSelect={handleSelectSavedIdea}
            />
          )}


          {/* =====================================
              ANALYSIS RESULT
          ====================================== */}
          {page === 'analysis-result' && (
            <AnalysisResultPage
              result={activeResult}
              onBack={() =>
                setPage('dashboard')
              }
              onViewAllSources={() =>
                setPage('sources')
              }
              isSaved={isActiveResultSaved}
              onSaveReport={handleSaveReport}
              onPivot={(res) => {
                setPivotData({
                  problem: res.problemStatement || res.title || '',
                  solution: res.mySolution || res.proposed || '',
                })
                setPage('new-analysis')
              }}
            />
          )}


          {/* =====================================
              SOURCES
          ====================================== */}
          {page === 'sources' && (
            <SourcesPage
              sources={
                activeResult.similarSolutions || []
              }
              onBackToResults={() =>
                setPage('analysis-result')
              }
              onBackToSummary={() =>
                setPage('analysis-result')
              }
            />
          )}

          {page == 'login' && (
            <Login
              onNavigate={setPage}
              onLoginSuccess={(loggedInUser) => {
                setLoginUser(loggedInUser);
              }} />
          )}

          {page == 'signup' && (
            <SignUp
              onNavigate={setPage}
              onSignupSuccess={(e) => {
                setSignInUser(e);
              }}
            />
          )}
        </div>
      </main>

      {/* Global Command Bar Modal (Cmd+K / Ctrl+K) */}
      <CommandBarModal
        isOpen={isCommandBarOpen}
        onClose={() => setIsCommandBarOpen(false)}
        analyses={analyses}
        onSelectAnalysis={(item) => handleSelectAnalysis(item)}
        onNavigate={(targetPage) => {
          if (targetPage === 'command-bar-toggle') {
            setIsCommandBarOpen((prev) => !prev)
          } else {
            setPage(targetPage)
          }
        }}
      />
    </div>
  )
}