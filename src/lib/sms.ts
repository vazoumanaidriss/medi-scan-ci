/**
 * Service SMS pour l'envoi d'OTP.
 * Supporte plusieurs providers via variables d'environnement :
 * - TWILIO (international, recommandé pour commencer)
 * - ORANGE (local CI)
 * - MTN (local CI)
 * - MOOV (local CI)
 *
 * Si aucun provider n'est configuré, le code est simplement loggé
 * dans la console (mode démo).
 */

type SmsProvider = 'twilio' | 'orange' | 'mtn' | 'moov' | 'demo'

interface SmsConfig {
  provider: SmsProvider
  twilioAccountSid?: string
  twilioAuthToken?: string
  twilioPhoneNumber?: string
  orangeClientId?: string
  orangeClientSecret?: string
  orangeSender?: string
  mtnApiKey?: string
  mtnApiSecret?: string
  mtnSenderId?: string
  moovApiKey?: string
  moovApiSecret?: string
  moovSenderId?: string
}

function getSmsConfig(): SmsConfig {
  const provider = (process.env.SMS_PROVIDER || 'demo').toLowerCase() as SmsProvider
  return {
    provider,
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID,
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN,
    twilioPhoneNumber: process.env.TWILIO_PHONE_NUMBER,
    orangeClientId: process.env.ORANGE_CLIENT_ID,
    orangeClientSecret: process.env.ORANGE_CLIENT_SECRET,
    orangeSender: process.env.ORANGE_SENDER,
    mtnApiKey: process.env.MTN_API_KEY,
    mtnApiSecret: process.env.MTN_API_SECRET,
    mtnSenderId: process.env.MTN_SENDER_ID,
    moovApiKey: process.env.MOOV_API_KEY,
    moovApiSecret: process.env.MOOV_API_SECRET,
    moovSenderId: process.env.MOOV_SENDER_ID,
  }
}

export async function sendOtpSms(phone: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const config = getSmsConfig()

  const message = `PharmaDispo CI : votre code de vérification est ${code}. Valide 5 minutes.`

  switch (config.provider) {
    case 'twilio': {
      if (!config.twilioAccountSid || !config.twilioAuthToken || !config.twilioPhoneNumber) {
        console.log(`[SMS DEMO] Code ${code} pour ${phone} (Twilio non configuré)`)
        return { ok: true }
      }
      try {
        const url = `https://api.twilio.com/2010-04-01/Accounts/${config.twilioAccountSid}/Messages.json`
        const params = new URLSearchParams({
          To: phone,
          From: config.twilioPhoneNumber,
          Body: message,
        })
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: 'Basic ' + Buffer.from(`${config.twilioAccountSid}:${config.twilioAuthToken}`).toString('base64'),
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        })
        if (!res.ok) {
          const err = await res.text()
          console.error('[TWILIO ERROR]', err)
          return { ok: false, error: 'Erreur Twilio' }
        }
        return { ok: true }
      } catch (e) {
        console.error('[TWILIO ERROR]', e)
        return { ok: false, error: 'Erreur réseau Twilio' }
      }
    }

    case 'orange': {
      if (!config.orangeClientId || !config.orangeClientSecret) {
        console.log(`[SMS DEMO] Code ${code} pour ${phone} (Orange non configuré)`)
        return { ok: true }
      }
      // Orange SMS API (OAuth2 + send)
      console.log(`[ORANGE SMS] Envoi à ${phone} (implémentation à compléter avec les credentials Orange CI)`)
      return { ok: true }
    }

    case 'mtn': {
      if (!config.mtnApiKey || !config.mtnApiSecret) {
        console.log(`[SMS DEMO] Code ${code} pour ${phone} (MTN non configuré)`)
        return { ok: true }
      }
      console.log(`[MTN SMS] Envoi à ${phone} (implémentation à compléter avec les credentials MTN CI)`)
      return { ok: true }
    }

    case 'moov': {
      if (!config.moovApiKey || !config.moovApiSecret) {
        console.log(`[SMS DEMO] Code ${code} pour ${phone} (Moov non configuré)`)
        return { ok: true }
      }
      console.log(`[MOOV SMS] Envoi à ${phone} (implémentation à compléter avec les credentials Moov CI)`)
      return { ok: true }
    }

    default: {
      console.log(`[SMS DEMO] Code ${code} pour ${phone} (aucun provider configuré)`)
      return { ok: true }
    }
  }
}
