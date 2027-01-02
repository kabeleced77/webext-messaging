import {
  IOneOffMessagingCallback,
  IMessagingMessage,
  IMessagingMessageWithContent,
  MessagingMessageWithContent,
} from '@kabeleced/webext-messaging'
import { IMessagingMessageName } from '@kabeleced/webext-messaging'
import { MessagingMessageNameTimeNow } from './MessagingMessageNameTimeNow'

export class MessagingCallbackTimeNow
  implements IOneOffMessagingCallback<IMessagingMessage, IMessagingMessageWithContent<string>>
{
  constructor() {}

  public messageName(): IMessagingMessageName {
    return new MessagingMessageNameTimeNow()
  }
  public execute(messageReceived: IMessagingMessage): Promise<IMessagingMessageWithContent<string>> {
    return new Promise((resolve) => {
      console.log(
        `Callback ${this.messageName().name} received message: ${JSON.stringify(messageReceived)}`,
      )
      const reply = new MessagingMessageWithContent<string>(this.messageName(), new Date().toISOString())
      console.log(
        `Callback ${this.messageName().name} reply with message: ${JSON.stringify(reply)}`,
      )
      resolve(reply)
    })
  }
}
