import { lazy } from 'react'
import LazyLoadError from '~/components/Loading/LazyLoadError'

// React.lazy caches a failed import. A reload can fetch fresh assets after a deployment.
export const lazyWithReload = (load) => lazy(() => load().catch(() => ({ default: LazyLoadError })))
