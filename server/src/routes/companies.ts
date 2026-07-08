import { Router } from 'express'
import { getAllCompanies } from '../repos/companies.js'

export const companiesRouter = Router()

companiesRouter.get('/', (_req, res) => {
  res.json(getAllCompanies())
})
