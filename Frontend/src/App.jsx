import { useState, useEffect } from 'react'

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
  const [dbConnected, setDbConnected] = useState(false)
  const [analyses, setAnalyses] = useState(() => {
    try {
      const stored = localStorage.getItem('innogap_analyses')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch (_) {}
    return initialAnalyses
  })
  const [savedIdeas, setSavedIdeas] = useState(() => {
    try {
      const stored = localStorage.getItem('innogap_saved_ideas')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) return parsed
      }
    } catch (_) {}
    return []
  })

  // Load persisted analyses & saved ideas from MongoDB (via Express) on mount
  useEffect(() => {
    let cancelled = false

    const syncFromDatabase = async () => {
      try {
        const [analysesRes, savedRes] = await Promise.all([
          fetch('http://localhost:5000/api/analyses'),
          fetch('http://localhost:5000/api/saved-ideas'),
        ])

        if (!analysesRes.ok || !savedRes.ok) return

        const analysesPayload = await analysesRes.json()
        const savedPayload = await savedRes.json()

        if (!cancelled && analysesPayload.connected) {
          setDbConnected(true)
          setAnalyses(Array.isArray(analysesPayload.items) ? analysesPayload.items : [])
          setSavedIdeas(Array.isArray(savedPayload.items) ? savedPayload.items : [])
        }
      } catch (err) {
        // Backend offline or MongoDB not connected yet; keep localStorage fallback silently
      }
    }

    syncFromDatabase()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (dbConnected) return
    try {
      localStorage.setItem('innogap_analyses', JSON.stringify(analyses))
    } catch (_) {}
  }, [analyses, dbConnected])

  useEffect(() => {
    if (dbConnected) return
    try {
      localStorage.setItem('innogap_saved_ideas', JSON.stringify(savedIdeas))
    } catch (_) {}
  }, [savedIdeas, dbConnected])
  const [activeResult, setActiveResult] = useState(mockAnalysisResult)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false)
  const [pivotData, setPivotData] = useState(null)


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
        } catch (_) {}
        throw new Error(errMessage)
      }

      const result = await response.json()

      const newEntry = {
        id: result._id || `local-${Date.now()}`,
        _id: result._id || undefined,

        title: truncate(problem),

        icon: DEFAULT_NEW_ANALYSIS_ICON,

        iconBg:
          DEFAULT_NEW_ANALYSIS_ICON_BG,

        result:
          result.overallResult?.toUpperCase() ||
          '',

        date: formatToday(),

        resultData: result,

        problemStatement: problem,

        mySolution: solution,
      }

      // Put newest analysis at top
      setAnalyses((prev) => [
        newEntry,
        ...prev,
      ])

      // Open result
      openResult(result)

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
  const handleSaveReport = async () => {
    const alreadySaved =
      savedIdeas.some(
        (item) =>
          item.title === activeResult.title ||
          (activeResult._id && item._id === activeResult._id)
      )

    if (alreadySaved) {
      return
    }

    const fallbackItem = {
      id: activeResult._id || `saved-${Date.now()}`,
      _id: activeResult._id || undefined,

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

    // Optimistic UI update
    setSavedIdeas((prev) => [
      fallbackItem,
      ...prev,
    ])

    if (dbConnected) {
      try {
        const response = await fetch('http://localhost:5000/api/saved-ideas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            analysisId: activeResult._id,
            title: activeResult.title,
            problemStatement: activeResult.title,
            mySolution: activeResult.proposed,
            resultData: activeResult,
          }),
        })

        if (response.ok) {
          const data = await response.json()
          if (data?.item) {
            setSavedIdeas((prev) =>
              prev.map((item) =>
                item.id === fallbackItem.id ? data.item : item
              )
            )
          }
        }
      } catch (err) {
        console.error('Failed to persist saved idea to MongoDB:', err)
      }
    }
  }


  // -----------------------------------
  // Check whether current report is saved
  // -----------------------------------
  const isActiveResultSaved =
    savedIdeas.some(
      (item) =>
        item.title === activeResult.title ||
        (activeResult._id && item._id === activeResult._id)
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
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--bg)] text-[var(--ink)]">

      {/* =========================================
          FIXED SIDEBAR
      ========================================== */}
      <Sidebar
        active={sidebarActive}
        onNavigate={setPage}
      />


      {/* =========================================
          SCROLLABLE MAIN AREA
      ========================================== */}
      <main
        className="relative min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[linear-gradient(135deg,var(--bg)_0%,var(--bg-edge)_100%)]"
      >
        <div
          className="
            mx-auto
            w-full
            max-w-[1500px]
            px-4
            pb-8
            pt-5
            sm:px-6
            lg:px-8
          "
        >

          {/* =====================================
              DASHBOARD
          ====================================== */}
          {page === 'dashboard' && (
            <>
              <PageHeader
                onStartAnalysis={() =>
                  setPage('new-analysis')
                }
                onOpenCommandBar={() =>
                  setIsCommandBarOpen(true)
                }
              />

              <DashboardStats analyses={analyses} savedIdeas={savedIdeas} />

              <div
                className="
                  grid
                  grid-cols-1
                  gap-6
                  xl:grid-cols-[minmax(0,1fr)_360px]
                "
              >
                <RecentAnalyses
                  analyses={analyses}
                  onSelect={handleSelectAnalysis}
                  onViewAll={() =>
                    setPage('my-analyses')
                  }
                />

                <HowItWorks />
              </div>
            </>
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