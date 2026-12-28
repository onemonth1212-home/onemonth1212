import React, { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Section } from './ui'
import Home from './Home'
import { Course, Courses } from './Courses'
import { Service, Tours, Tour } from './Stories'
import { About, Instructors, Contact, Community, Policy } from './Pages'
import Schedule from './Schedule'
const Training = lazy(() => import('./Training'))
export default function SitePages() {
  const { search } = useLocation()
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="about" element={<About />} />
      <Route path="instructors" element={<Instructors />} />
      <Route path="courses" element={<Courses />} />
      <Route path="courses/:id" element={<Course />} />
      <Route path="calendar" element={<Schedule />} />
      <Route path="tours" element={<Tours />} />
      <Route path="tours/:id" element={<Tour />} />
      <Route path="community" element={<Community />} />
      <Route
        path="training"
        element={
          <Suspense fallback={<div className="wrap pad">불러오는 중…</div>}>
            <Training />
          </Suspense>
        }
      />
      <Route path="contact" element={<Contact key={search} />} />
      <Route path="photo" element={<Service />} />
      <Route path="gear" element={<Service gear />} />
      <Route path="terms" element={<Policy />} />
      <Route path="privacy" element={<Policy privacy />} />
      <Route path="*" element={<Section title="페이지를 찾을 수 없습니다" to="/" link="홈으로" />} />
    </Routes>
  )
}
