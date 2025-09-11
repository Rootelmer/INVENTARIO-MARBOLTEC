import { Request, Response } from 'express';
import webpush from 'web-push';
import PushSubscription from '../models/PushSubscription';

const VAPID_PUBLIC_KEY = 'BC4Xzx-vLLDBn342Z4FCUk7fEssgU0gWiFy6BULgo6NzaU7lm1Er383ZMTIQKJ3MAy08I6PGtjnOXAl7a1VwHVc';
const VAPID_PRIVATE_KEY = 'MKNyGKjDsavelsU_f4ZXhJAn2s64RCDFNZujevu8H4g';

webpush.setVapidDetails(
  'mailto:tu-email@example.com',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

export const subscribeToPush = async (req: Request, res: Response) => {
  try {
    const subscriptionData = req.body;
    console.log('Recibiendo nueva suscripción:', subscriptionData);

    await PushSubscription.findOneAndUpdate(
      { endpoint: subscriptionData.endpoint },
      subscriptionData,
      { upsert: true, new: true }
    );

    res.status(201).json({ message: 'Suscripción guardada' });
  } catch (error) {
    console.error('Error al guardar la suscripción:', error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

/**
 * Función para enviar una notificación push a todos los suscriptores.
 * @param message El mensaje de la notificación.
 * @param url La URL para abrir al hacer clic en la notificación.
 * @param imageUrl (Opcional) La URL de la imagen principal para la notificación.
 */
export const sendPushNotification = async (message: string, url: string, imageUrl?: string) => {
  try {
    const subscriptions = await PushSubscription.find();

    const payload: any = {
      notification: {
        title: '¡Producto Agotado!',
        body: message,
        icon: 'https://cdn-icons-png.flaticon.com/512/3592/3592186.png',
        data: {
          url: url
        },
        actions: [{
          action: 'open-url',
          title: 'Ver Producto'
        }],
      },
    };

    if (imageUrl) {
      payload.notification.image = imageUrl;
    }

    for (const subscription of subscriptions) {
      try {
        await webpush.sendNotification(subscription.toObject(), JSON.stringify(payload));
      } catch (pushError) {
        console.error('Error al enviar la notificación push:', pushError);
      }
    }
  } catch (error) {
    console.error('Error al obtener suscripciones o enviar notificaciones:', error);
  }
};

/**
 * Manejador de ruta para enviar notificaciones push.
 * Este endpoint recibe una solicitud POST y envía la notificación.
 */
export const enviarNotificacionPush = async (req: Request, res: Response) => {
  try {
    const { message, url, imageUrl } = req.body;
    await sendPushNotification(message, url, imageUrl);
    res.status(200).json({ message: 'Notificaciones enviadas' });
  } catch (error) {
    console.error('Error al enviar notificaciones desde la API:', error);
    res.status(500).json({ message: 'Error en el servidor' });
  }
};
