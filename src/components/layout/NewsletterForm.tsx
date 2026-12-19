import { useId, useState } from 'react';
import { validEmail } from '../../utils/homepage';

export function NewsletterForm() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(false);
  return (
    <form
      className="newsletter-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const valid = validEmail(email);
        setInvalid(!valid);
        setMessage(
          valid
            ? 'Email valid. Ini hanya demonstrasi; tidak ada langganan yang dibuat atau data yang dikirim.'
            : 'Masukkan alamat email yang valid.',
        );
      }}
    >
      <label htmlFor={id}>Berlangganan Berita Terbaru</label>
      <div className="newsletter-control">
        <input
          id={id}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          placeholder="Masukkan email"
          aria-invalid={invalid || undefined}
          aria-describedby={`${id}-notice ${id}-feedback`}
          onChange={(event) => {
            setEmail(event.target.value);
            setMessage('');
            setInvalid(false);
          }}
        />
        <button type="submit" aria-label="Periksa email langganan">
          <i className="bi bi-send-fill" aria-hidden="true" />
        </button>
      </div>
      <p id={`${id}-notice`} className="newsletter-notice">
        Demo formulir · Belum terhubung ke layanan langganan.
      </p>
      <p id={`${id}-feedback`} className="newsletter-feedback" role="status">
        {message}
      </p>
    </form>
  );
}
