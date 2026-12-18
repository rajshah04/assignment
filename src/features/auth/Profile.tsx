import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { Button, ErrorText, TextField } from '../../components/ui/Controls'
import { readSession, saveProfile, taken, type ProfileData } from '../../services/auth'
import { CropPhoto } from './CropPhoto'

const invalidFile = 'Invalid file. Please use a PNG or JPG under 5MB.'
const required = 'A profile photo is required'

export function Profile() {
  const navigate = useNavigate()
  const [initial] = useState(readSession)
  const [photo, setPhoto] = useState(initial?.photo || '')
  const [file, setFile] = useState<{ name: string; url: string }>()
  useEffect(() => () => { if (file) URL.revokeObjectURL(file.url) }, [file])
  const [error, setError] = useState('')
  const { register, control, setValue, handleSubmit, formState: { isSubmitting } } =
    useForm<Omit<ProfileData, 'photo'>>({
      defaultValues: { firstName: initial?.firstName ?? '', lastName: initial?.lastName ?? '', username: initial?.username ?? '' },
    })
  const [firstName, lastName, username] = useWatch({ control, name: ['firstName', 'lastName', 'username'] })
  const unavailable = taken.includes(username) && username !== initial?.username
  const valid = firstName.trim() && lastName.trim() && username && !unavailable

  async function selectFile(next?: File) {
    if (!next) return
    if (next.size > 5 * 1024 * 1024) {
      setError('This file is too large. Please use a PNG or JPG under 5MB.')
      return
    }
    if (!['image/png', 'image/jpeg'].includes(next.type)) return setError(invalidFile)
    try {
      const bitmap = await createImageBitmap(next)
      bitmap.close()
      setError('')
      setFile({ name: next.name, url: URL.createObjectURL(next) })
    } catch {
      setError(invalidFile)
    }
  }

  const submit = handleSubmit(async data => {
    if (!photo) return setError(required)
    if (!valid) return
    await saveProfile({ ...data, photo })
    navigate('/website')
  })

  return (
    <form className="profile-step font-inter" onSubmit={submit}>
      <header className="text-center">
        <h1 id="title" className="text-type-6">Complete your profile</h1>
        <p className="mt-space-24 text-type-7 text-secondary">This is how fans will see you.</p>
      </header>
      <div className="flex flex-col items-center gap-space-24">
        <label className="avatar-label" data-required={error === required} data-error={!!error}>
          <input type="file" className="sr-only" accept="image/png,image/jpeg" aria-label="Upload photo"
            onChange={event => { void selectFile(event.target.files?.[0]); event.target.value = '' }} />
          {photo ? <>
            <img className="avatar" src={photo} alt="Profile" />
            <span className="text-type-9 text-secondary underline underline-offset-2">Replace Photo</span>
          </> : <span className="avatar">
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden>
              <circle cx="24" cy="14.5" r="7.5"/><path d="M11 38v-1a9 9 0 0 1 9-9h8a9 9 0 0 1 9 9v1q0 2-2 2H13q-2 0-2-2Z"/>
            </svg>
            <b className="text-type-8">+</b>
          </span>}
        </label>
        {error && <ErrorText id="photo-error">{error}</ErrorText>}
      </div>
      <div className="grid grid-cols-2 gap-space-12">
        <label>First Name<TextField {...register('firstName')} placeholder="First name" /></label>
        <label>Last Name<TextField {...register('lastName')} placeholder="Last name" /></label>
      </div>
      <div className="flex flex-col gap-space-6">
        <label>Username<TextField {...register('username')} value={username} placeholder="Choose a username"
          onChange={event => setValue('username', event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
          aria-invalid={unavailable} aria-describedby={unavailable ? 'auth-error' : 'url-preview'} /></label>
        {unavailable && <>
          <ErrorText>This username is already taken.</ErrorText>
          <div className="flex gap-space-8 text-type-5">
            <span className="text-placeholder">Try:</span>
            {['raj.shah', 'raj_s', 'itsraj'].map(name =>
              <button className="suggestion text-type-5" type="button" key={name}
                onClick={() => setValue('username', name)}>{name}</button>)}
          </div>
        </>}
      </div>
      <p id="url-preview" className="break-all text-center text-type-5 text-placeholder">creators.app/{username || 'username'}</p>
      <Button disabled={!valid || (!!error && !photo)} loading={isSubmitting}
        className={unavailable ? 'primary taken' : photo ? 'primary with-photo' : 'primary'}>Continue</Button>
      {file && <CropPhoto file={file} cancel={() => setFile(undefined)}
        save={data => { setPhoto(data); setFile(undefined); setError('') }} />}
    </form>
  )
}
