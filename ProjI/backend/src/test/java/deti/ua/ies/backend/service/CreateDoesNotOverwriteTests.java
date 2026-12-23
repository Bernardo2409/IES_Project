package deti.ua.ies.backend.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.Answers;
import org.mockito.Mockito;
import org.mockito.invocation.InvocationOnMock;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.JpaRepository;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

/** An id sent by the client must never reach the repository, or it would replace another user's record. */
class CreateDoesNotOverwriteTests {

    @ParameterizedTest
    @CsvSource({
            "SleepService, saveSleep, Sleep",
            "SleepService, saveSleepIfMissing, Sleep",
            "ReadingService, saveReading, Reading",
            "AlertService, saveAlert, Alert",
            "EmergencyContactService, saveContact, EmergencyContact",
            "AchievementService, saveAchievement, Achievement",
            "ActivityService, saveActivity, Activity",
            "NotificationService, saveNotification, Notification"
    })
    void ignoresTheIdSentByTheClient(String serviceName, String methodName, String modelName) throws Exception {
        Class<?> model = Class.forName("deti.ua.ies.backend.model." + modelName);
        Object record = model.getDeclaredConstructor().newInstance();
        model.getMethod("setId", Integer.class).invoke(record, 99);
        model.getMethod("setUserId", Integer.class).invoke(record, 1);

        AtomicReference<Object> saved = new AtomicReference<>();
        Constructor<?> constructor = Class.forName("deti.ua.ies.backend.service." + serviceName).getConstructors()[0];
        Object service = constructor.newInstance(Arrays.stream(constructor.getParameterTypes())
                .map(type -> Mockito.mock(type, call -> answer(call, model, saved)))
                .toArray());

        for (Field field : service.getClass().getDeclaredFields()) {
            if (field.isAnnotationPresent(Autowired.class)) {
                field.setAccessible(true);
                field.set(service, Mockito.mock(field.getType()));
            }
        }

        Method save = service.getClass().getMethod(methodName, model);
        save.invoke(service, record);

        assertNotNull(saved.get(), "the record was not saved");
        assertNull(model.getMethod("getId").invoke(saved.get()));
    }

    private static Object answer(InvocationOnMock call, Class<?> model, AtomicReference<Object> saved) throws Throwable {
        if (call.getMock() instanceof JpaRepository && call.getMethod().getName().equals("save")
                && model.isInstance(call.getArgument(0))) {
            saved.set(call.getArgument(0));
            return call.getArgument(0);
        }
        return Answers.RETURNS_DEFAULTS.answer(call);
    }
}
