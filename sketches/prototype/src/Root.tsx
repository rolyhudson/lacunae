import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'

export default function Root() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return <Outlet />
}
